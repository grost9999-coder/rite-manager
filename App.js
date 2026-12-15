import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const OPTIONS = [
  { id: 'tree', title: '樹葬', desc: '骨灰埋入樹木根部，回歸自然，不立碑、不留骨灰罈。' },
  { id: 'flower', title: '花葬', desc: '骨灰埋入花圃，與花草共生，適合喜歡花園氛圍的家屬。' },
  { id: 'sea', title: '海葬', desc: '骨灰拋灑於政府核准海域，需申請並由專船出海。' },
  { id: 'plant', title: '骨灰植存', desc: '骨灰經研磨後植存於專區，不焚燒、不進塔。' },
  { id: 'eco', title: '環保納骨', desc: '不使用傳統石材墓碑，以簡約、環保方式安置。' },
];

export default function App() {
  const [selected, setSelected] = useState(OPTIONS[0]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>儀式管理</Text>
      <Text style={styles.sub}>環保葬選項</Text>

      {OPTIONS.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.card, selected.id === item.id && styles.cardActive]}
          onPress={() => setSelected(item)}
        >
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDesc}>{item.desc}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.detail}>
        <Text style={styles.detailTitle}>目前選擇：{selected.title}</Text>
        <Text style={styles.detailDesc}>{selected.desc}</Text>
      </View>

      <StatusBar style="dark" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F5F0', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginTop: 40 },
  sub: { fontSize: 16, color: '#666', marginTop: 6, marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E0D8' },
  cardActive: { borderColor: '#2F6B4F', borderWidth: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold' },
  cardDesc: { fontSize: 14, color: '#555', marginTop: 6, lineHeight: 20 },
  detail: { backgroundColor: '#EAF2EC', borderRadius: 12, padding: 16, marginTop: 8, marginBottom: 40 },
  detailTitle: { fontSize: 16, fontWeight: 'bold' },
  detailDesc: { fontSize: 14, color: '#333', marginTop: 6, lineHeight: 20 },
});
