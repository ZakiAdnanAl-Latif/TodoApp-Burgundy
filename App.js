import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Kunci penyimpanan, mirip nama file untuk menyimpan data.
const KUNCI = 'daftar-tugas';

// Palet warna Burgundy Premium Theme
const WARNA = {
  burgundy: '#800020',
  deepBurgundy: '#4A001F',
  softBurgundy: '#A63D57',
  background: '#F8F4F5',
  card: '#FFFFFF',
  textPrimary: '#2D1820',
  textSecondary: '#8C7880',
  success: '#3D8063',
  danger: '#C0394B',
  border: '#ECE2E5',
  track: '#EFE5E8',
  softTint: '#F4E8EC',
  successSoft: '#E8F3EE',
  dangerSoft: '#FBECEF',
};

const FILTER_OPSI = [
  { key: 'semua', label: 'Semua' },
  { key: 'belum', label: 'Belum Selesai' },
  { key: 'selesai', label: 'Selesai' },
];

function IconPlus({ color = '#FFFFFF', size = 18 }) {
  const thickness = 2.5;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: thickness,
          backgroundColor: color,
          borderRadius: thickness / 2,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: thickness,
          height: size,
          backgroundColor: color,
          borderRadius: thickness / 2,
        }}
      />
    </View>
  );
}

function IconTrash({ color = WARNA.danger }) {
  return (
    <View style={styles.trashIcon}>
      <View style={[styles.trashLid, { backgroundColor: color }]} />
      <View style={[styles.trashBody, { borderColor: color }]}>
        <View style={[styles.trashLine, { backgroundColor: color }]} />
        <View style={[styles.trashLine, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

function TaskItem({ item, onToggle, onLongPress, onDelete }) {
  const scale = useRef(new Animated.Value(1)).current;
  const checkScale = useRef(new Animated.Value(item.selesai ? 1 : 0.85)).current;

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: item.selesai ? 1 : 0.88,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();
  }, [item.selesai, checkScale]);

  function handlePressIn() {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      friction: 8,
    }).start();
  }

  function handlePressOut() {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
    }).start();
  }

  return (
    <Animated.View style={[styles.itemCard, item.selesai && styles.itemCardSelesai, { transform: [{ scale }] }]}>
      <Pressable
        style={styles.itemMain}
        onPress={() => onToggle(item.id)}
        onLongPress={() => onLongPress(item)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        delayLongPress={350}
      >
        <Animated.View
          style={[
            styles.checkbox,
            item.selesai ? styles.checkboxSelesai : styles.checkboxBelum,
            { transform: [{ scale: checkScale }] },
          ]}
        >
          {item.selesai ? <Text style={styles.checkmark}>✓</Text> : null}
        </Animated.View>

        <View style={styles.itemTextWrap}>
          <Text style={[styles.judulItem, item.selesai && styles.judulSelesai]} numberOfLines={3}>
            {item.judul}
          </Text>
        </View>
      </Pressable>

      <TouchableOpacity
        style={styles.tombolHapusItem}
        onPress={() => onDelete(item)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        activeOpacity={0.7}
        accessibilityLabel={`Hapus ${item.judul}`}
      >
        <IconTrash color={WARNA.danger} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function App() {
  const [teks, setTeks] = useState(''); // isi kolom input
  const [tugas, setTugas] = useState([]); // daftar tugas (list of dict)
  const [siap, setSiap] = useState(false); // penanda: data lama sudah selesai dimuat
  const [filterAktif, setFilterAktif] = useState('semua');

  // State modal edit judul tugas
  const [tugasDiedit, setTugasDiedit] = useState(null);
  const [judulEdit, setJudulEdit] = useState('');
  const [errorEdit, setErrorEdit] = useState('');

  // Animasi progress bar
  const progressAnim = useRef(new Animated.Value(0)).current;

  // 1) Muat data tersimpan. [] di akhir artinya "jalankan sekali saat aplikasi dibuka".
  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) setTugas(JSON.parse(data));
      } catch (e) {
        console.log('Gagal memuat data', e);
      }
      setSiap(true);
    }
    muat();
  }, []);

  // 2) Simpan data setiap kali `tugas` berubah.
  // Pengecekan `siap` mencegah data lama tertimpa daftar kosong saat pertama dibuka.
  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify(tugas)).catch((e) =>
      console.log('Gagal menyimpan data', e)
    );
  }, [tugas, siap]);

  const totalTugas = tugas.length;
  const jumlahSelesai = tugas.filter((t) => t.selesai).length;
  const jumlahBelum = totalTugas - jumlahSelesai;
  const persentaseSelesai = totalTugas === 0 ? 0 : Math.round((jumlahSelesai / totalTugas) * 100);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: persentaseSelesai,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [persentaseSelesai, progressAnim]);

  function tambah() {
    const bersih = teks.trim();
    if (bersih === '') return;
    const baru = { id: Date.now().toString(), judul: bersih, selesai: false };
    setTugas([baru, ...tugas]);
    setTeks('');
  }

  function centang(id) {
    setTugas(tugas.map((t) => (t.id === id ? { ...t, selesai: !t.selesai } : t)));
  }

  function hapus(id) {
    setTugas(tugas.filter((t) => t.id !== id));
  }

  function konfirmasiHapus(item) {
    Alert.alert(
      'Hapus Tugas',
      `Apakah Anda yakin ingin menghapus "${item.judul}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => hapus(item.id) },
      ],
      { cancelable: true }
    );
  }

  function konfirmasiHapusSelesai() {
    if (jumlahSelesai === 0) {
      Alert.alert('Info', 'Belum ada tugas yang selesai untuk dihapus.');
      return;
    }

    Alert.alert(
      'Hapus Tugas Selesai',
      `Hapus ${jumlahSelesai} tugas yang sudah selesai?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => setTugas((prev) => prev.filter((t) => !t.selesai)),
        },
      ],
      { cancelable: true }
    );
  }

  function bukaModalEdit(item) {
    setTugasDiedit(item);
    setJudulEdit(item.judul);
    setErrorEdit('');
  }

  function tutupModalEdit() {
    setTugasDiedit(null);
    setJudulEdit('');
    setErrorEdit('');
  }

  function simpanEdit() {
    const bersih = judulEdit.trim();
    if (bersih === '') {
      setErrorEdit('Judul tugas tidak boleh kosong.');
      return;
    }

    setTugas((prev) => prev.map((t) => (t.id === tugasDiedit.id ? { ...t, judul: bersih } : t)));
    tutupModalEdit();
  }

  const tugasTersaring = tugas.filter((t) => {
    if (filterAktif === 'belum') return !t.selesai;
    if (filterAktif === 'selesai') return t.selesai;
    return true;
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  function renderEmptyState() {
    let judulKosong = 'Belum ada tugas. Yuk, mulai produktif!';
    let subKosong = 'Tulis tugas pertamamu di kolom atas lalu tekan tombol +.';

    if (totalTugas > 0 && filterAktif === 'belum') {
      judulKosong = 'Semua tugas sudah selesai!';
      subKosong = 'Kerja bagus! Tidak ada tugas yang tertunda saat ini.';
    } else if (totalTugas > 0 && filterAktif === 'selesai') {
      judulKosong = 'Belum ada tugas yang selesai.';
      subKosong = 'Ketuk tugas pada daftar untuk menandainya sebagai selesai.';
    }

    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIllustration}>
          <View style={styles.emptyInnerCircle}>
            <Text style={styles.emptyGlyph}>{totalTugas > 0 && filterAktif === 'belum' ? '★' : '✓'}</Text>
          </View>
        </View>
        <Text style={styles.emptyTitle}>{judulKosong}</Text>
        <Text style={styles.emptySub}>{subKosong}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header modern burgundy */}
      <View style={styles.header}>
        <View style={styles.headerDecorTop} />
        <View style={styles.headerDecorBottom} />

        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>My Tasks</Text>
            <Text style={styles.headerSubtitle}>Stay productive, stay focused.</Text>
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{persentaseSelesai}%</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        {/* Dashboard ringkasan */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: WARNA.softTint }]}>
              <Text style={[styles.statIcon, { color: WARNA.burgundy }]}>▤</Text>
            </View>
            <Text style={styles.statNumber}>{totalTugas}</Text>
            <Text style={styles.statLabel}>Semua</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: WARNA.dangerSoft }]}>
              <Text style={[styles.statIcon, { color: WARNA.softBurgundy }]}>◷</Text>
            </View>
            <Text style={[styles.statNumber, { color: WARNA.burgundy }]}>{jumlahBelum}</Text>
            <Text style={styles.statLabel}>Belum</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: WARNA.successSoft }]}>
              <Text style={[styles.statIcon, { color: WARNA.success }]}>✓</Text>
            </View>
            <Text style={[styles.statNumber, { color: WARNA.success }]}>{jumlahSelesai}</Text>
            <Text style={styles.statLabel}>Selesai</Text>
          </View>
        </View>

        {/* Progress indicator */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progress Penyelesaian</Text>
            <Text style={styles.progressPercent}>
              {jumlahSelesai}/{totalTugas} ({persentaseSelesai}%)
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressWidth,
                  backgroundColor: persentaseSelesai === 100 && totalTugas > 0 ? WARNA.success : WARNA.burgundy,
                },
              ]}
            />
          </View>
        </View>

        {/* Input dan tombol tambah tugas */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={teks}
            onChangeText={setTeks}
            placeholder="Tulis tugas baru..."
            placeholderTextColor={WARNA.textSecondary}
            onSubmitEditing={tambah}
            returnKeyType="done"
          />
          <TouchableOpacity
            style={styles.tombolTambah}
            onPress={tambah}
            activeOpacity={0.85}
            accessibilityLabel="Tambah tugas"
          >
            <IconPlus color="#FFFFFF" size={20} />
          </TouchableOpacity>
        </View>

        {/* Filter tugas */}
        <View style={styles.filterBar}>
          {FILTER_OPSI.map((opsi) => {
            const aktif = filterAktif === opsi.key;
            return (
              <TouchableOpacity
                key={opsi.key}
                style={[styles.filterPill, aktif && styles.filterPillAktif]}
                onPress={() => setFilterAktif(opsi.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterText, aktif && styles.filterTextAktif]}>{opsi.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bar aksi daftar tugas & hapus yang selesai */}
        <View style={styles.actionRow}>
          <Text style={styles.hintText}>Ketuk: selesai • Tahan: edit</Text>
          <TouchableOpacity
            style={[styles.tombolHapusSelesai, jumlahSelesai === 0 && styles.tombolHapusSelesaiKosong]}
            onPress={konfirmasiHapusSelesai}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.teksHapusSelesai,
                jumlahSelesai === 0 && styles.teksHapusSelesaiKosong,
              ]}
            >
              Hapus yang Selesai{jumlahSelesai > 0 ? ` (${jumlahSelesai})` : ''}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Daftar tugas */}
        <FlatList
          data={tugasTersaring}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskItem
              item={item}
              onToggle={centang}
              onLongPress={bukaModalEdit}
              onDelete={konfirmasiHapus}
            />
          )}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      </View>

      {/* Modal Edit Judul Tugas */}
      <Modal
        visible={tugasDiedit !== null}
        transparent
        animationType="fade"
        onRequestClose={tutupModalEdit}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Tugas</Text>
            <Text style={styles.modalSubtitle}>Ubah judul tugas lalu simpan perubahan.</Text>

            <TextInput
              style={[styles.modalInput, errorEdit ? styles.modalInputError : null]}
              value={judulEdit}
              onChangeText={(val) => {
                setJudulEdit(val);
                if (errorEdit && val.trim() !== '') setErrorEdit('');
              }}
              placeholder="Masukkan judul tugas"
              placeholderTextColor={WARNA.textSecondary}
              autoFocus
              onSubmitEditing={simpanEdit}
              returnKeyType="done"
            />

            {errorEdit ? <Text style={styles.modalErrorText}>{errorEdit}</Text> : null}

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={tutupModalEdit} activeOpacity={0.8}>
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={simpanEdit} activeOpacity={0.85}>
                <Text style={styles.modalSaveText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const TOP_PADDING = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 16 : 56;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WARNA.background,
  },
  header: {
    backgroundColor: WARNA.deepBurgundy,
    paddingTop: TOP_PADDING,
    paddingBottom: 38,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  headerDecorTop: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: WARNA.burgundy,
    opacity: 0.45,
    top: -60,
    right: -30,
  },
  headerDecorBottom: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: WARNA.softBurgundy,
    opacity: 0.22,
    bottom: -45,
    left: -25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#EAD8DD',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  headerBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  headerBadgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: -22,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: WARNA.card,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: WARNA.border,
    shadowColor: WARNA.deepBurgundy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statIcon: {
    fontSize: 14,
    fontWeight: '700',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: WARNA.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: WARNA.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  progressCard: {
    backgroundColor: WARNA.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: WARNA.border,
    shadowColor: WARNA.deepBurgundy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: WARNA.textPrimary,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: WARNA.burgundy,
  },
  progressTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: WARNA.track,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: WARNA.card,
    borderWidth: 1,
    borderColor: WARNA.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: WARNA.textPrimary,
    shadowColor: WARNA.deepBurgundy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  tombolTambah: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: WARNA.burgundy,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: WARNA.deepBurgundy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  filterBar: {
    flexDirection: 'row',
    backgroundColor: WARNA.card,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: WARNA.border,
    marginBottom: 10,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillAktif: {
    backgroundColor: WARNA.burgundy,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: WARNA.textSecondary,
  },
  filterTextAktif: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  hintText: {
    fontSize: 11.5,
    color: WARNA.textSecondary,
  },
  tombolHapusSelesai: {
    backgroundColor: WARNA.dangerSoft,
    borderWidth: 1,
    borderColor: '#ECC7CE',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  tombolHapusSelesaiKosong: {
    backgroundColor: '#F3ECEE',
    borderColor: WARNA.border,
  },
  teksHapusSelesai: {
    fontSize: 12,
    fontWeight: '700',
    color: WARNA.danger,
  },
  teksHapusSelesaiKosong: {
    color: WARNA.textSecondary,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 28,
    flexGrow: 1,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WARNA.card,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: WARNA.border,
    shadowColor: WARNA.deepBurgundy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  itemCardSelesai: {
    backgroundColor: '#FAF7F8',
    borderColor: '#EFE6E9',
    elevation: 1,
  },
  itemMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxBelum: {
    borderWidth: 2,
    borderColor: WARNA.softBurgundy,
    backgroundColor: '#FFFFFF',
  },
  checkboxSelesai: {
    backgroundColor: WARNA.success,
    borderWidth: 2,
    borderColor: WARNA.success,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  itemTextWrap: {
    flex: 1,
    paddingRight: 8,
  },
  judulItem: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    color: WARNA.textPrimary,
  },
  judulSelesai: {
    textDecorationLine: 'line-through',
    color: WARNA.textSecondary,
    fontWeight: '500',
  },
  tombolHapusItem: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: WARNA.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashIcon: {
    width: 14,
    height: 15,
    alignItems: 'center',
  },
  trashLid: {
    width: 14,
    height: 2,
    borderRadius: 1,
    marginBottom: 1.5,
  },
  trashBody: {
    width: 11,
    height: 11,
    borderWidth: 1.6,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2.5,
    borderBottomRightRadius: 2.5,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 1.5,
  },
  trashLine: {
    width: 1.4,
    height: 6,
    borderRadius: 1,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: WARNA.card,
    borderRadius: 20,
    paddingVertical: 34,
    paddingHorizontal: 24,
    marginTop: 8,
    borderWidth: 1,
    borderColor: WARNA.border,
  },
  emptyIllustration: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: WARNA.softTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyInnerCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: WARNA.burgundy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyGlyph: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: WARNA.textPrimary,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    color: WARNA.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(45, 24, 32, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: WARNA.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: WARNA.border,
    shadowColor: WARNA.deepBurgundy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: WARNA.textPrimary,
  },
  modalSubtitle: {
    fontSize: 13,
    color: WARNA.textSecondary,
    marginTop: 4,
    marginBottom: 14,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: WARNA.softBurgundy,
    borderRadius: 12,
    backgroundColor: WARNA.background,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: WARNA.textPrimary,
  },
  modalInputError: {
    borderColor: WARNA.danger,
  },
  modalErrorText: {
    color: WARNA.danger,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 18,
  },
  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: WARNA.softTint,
  },
  modalCancelText: {
    color: WARNA.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  modalSaveBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: WARNA.burgundy,
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
