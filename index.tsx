import { useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

type Cat = 'Cours' | 'Transport' | 'Vie';
type D = { id: number; libelle: string; montant: number; categorie: Cat; validee: boolean };

const INIT: D[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];
const CATS: Cat[] = ['Cours', 'Transport', 'Vie'];

export default function App() {
  const [ds, setDs] = useState<D[]>(INIT);
  const [lib, setLib] = useState('');
  const [mt, setMt] = useState('');
  const [cat, setCat] = useState<Cat>('Cours');
  const [err, setErr] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'toutes' | 'attente'>('toutes');
  const total = ds.reduce((s, d) => s + d.montant, 0);
  const valide = ds.filter(d => d.validee).reduce((s, d) => s + d.montant, 0);
  const attente = total - valide;
  const reste = 200 - total;

  const visible = filtre === 'toutes' ? ds : ds.filter(d => !d.validee);

  const submit = () => {
    const l = lib.trim();
    const m = Number(mt.replace(',', '.'));
    if (!l) return setErr('Libellé vide');
    if (!mt.trim() || isNaN(m) || m <= 0) return setErr('Montant invalide');
    if ((mt.split(/[.,]/)[1] || '').length > 2) return setErr('2 décimales max');

    if (editId !== null) {
      setDs(p => p.map(d => d.id === editId ? { ...d, libelle: l, montant: m, categorie: cat } : d));
      setEditId(null);
    } else {
      const id = ds.length ? Math.max(...ds.map(d => d.id)) + 1 : 1;
      setDs(p => [...p, { id, libelle: l, montant: m, categorie: cat, validee: false }]);
    }
    setLib(''); setMt(''); setCat('Cours'); setErr('');
  };

  const annuler = () => { setEditId(null); setLib(''); setMt(''); setCat('Cours'); setErr(''); };

  return (
    <View style={{ padding: 16, marginTop: 40 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>CampusBudget</Text>
      <Text>Total : {total} MAD</Text>
      <Text>{reste >= 0 ? `Budget restant : ${reste} MAD` : `Budget dépassé de ${-reste} MAD`}</Text>
      <Text>Validé : {valide} | En attente : {attente} | Nombre : {ds.length}</Text>

      <TextInput placeholder="Libellé" value={lib} onChangeText={setLib} style={{ borderWidth: 1,
         marginVertical: 4, padding: 6 }} />
      <TextInput placeholder="Montant" value={mt} onChangeText={setMt} keyboardType="decimal-pad"
       style={{ borderWidth: 1, marginVertical: 4, padding: 6 }} />

      <View style={{ flexDirection: 'row', marginVertical: 4 }}>
        {CATS.map(c => (
          <Pressable key={c} onPress={() => setCat(c)} style={{ padding: 6,
           borderWidth: 1, marginRight: 4, backgroundColor: cat === c ? '#0B2A5B' : '#fff' }}>
            <Text style={{ color: cat === c ? '#fff' : '#000' }}>{c}</Text>
          </Pressable>
        ))}
      </View>

      {err !== '' && <Text style={{ color: 'red' }}>{err}</Text>}

      <Pressable onPress={submit} style={{ backgroundColor: '#0B2A5B', padding: 8,
         marginVertical: 4 }}>
        <Text style={{ color: '#fff', textAlign: 'center' }}>
          {editId !== null ? 'Enregistrer' : 'Ajouter'}</Text>
      </Pressable>
      {editId !== null && <Pressable onPress={annuler}><Text style={{ color: 'gray',
         textAlign: 'center' }}>Annuler</Text></Pressable>}
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: 8 }}>
        <Pressable onPress={() => setFiltre('toutes')}><Text style={{ marginRight: 10,
           fontWeight: filtre === 'toutes' ? 'bold' : 'normal' }}>Toutes</Text></Pressable>
        <Pressable onPress={() => setFiltre('attente')}><Text style={{ fontWeight: filtre === 'attente' ? 
          'bold' : 'normal' }}>En attente</Text></Pressable>
      </View>
      {visible.length === 0 ? (
        <Text>Aucune dépense.</Text>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={d => String(d.id)}
          renderItem={({ item }) => (
            <View style={{ borderWidth: 1, padding: 8, marginVertical: 4 }}>
              <Text>{item.libelle} : {item.montant} MAD — {item.categorie} | 
                {item.validee ? 'Validée' : 'En attente'}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                <Pressable onPress={() => setDs(p => p.map(d => d.id === item.id ?
                   { ...d, validee: !d.validee } : d))}>
                  <Text>{item.validee ? 'Remettre en attente' : 'Valider'}</Text>
                </Pressable>
                <Pressable onPress={() => { setEditId(item.id); setLib(item.libelle);
                   setMt(String(item.montant)); setCat(item.categorie); }}>
                  <Text>Modifier</Text>
                </Pressable>
                <Pressable onPress={() => { setDs(p => p.filter(d => d.id !== item.id));
                   if (editId === item.id) annuler(); }}>
                  <Text style={{ color: 'red' }}>Supprimer</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}