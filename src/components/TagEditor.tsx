import React, { useState } from 'react';
import { View } from 'react-native';
import { Chip, TextInput, IconButton } from 'react-native-paper';
import { makeStyles } from '../theme/ThemeProvider';

interface Props {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export default function TagEditor({ tags, onChange }: Props) {
  const styles = useStyles();
  const [draft, setDraft] = useState('');

  const add = () => {
    const name = draft.trim();
    if (!name || tags.includes(name)) {
      setDraft('');
      return;
    }
    onChange([...tags, name]);
    setDraft('');
  };

  const remove = (name: string) => onChange(tags.filter((t) => t !== name));

  return (
    <View>
      <View style={styles.row}>
        <TextInput
          mode="outlined"
          dense
          placeholder="Add a tag"
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          style={styles.input}
        />
        <IconButton icon="plus" onPress={add} mode="contained-tonal" />
      </View>
      <View style={styles.chips}>
        {tags.map((t) => (
          <Chip key={t} onClose={() => remove(t)} style={styles.chip} compact>
            {t}
          </Chip>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { marginRight: 4, marginBottom: 4 },
}));
