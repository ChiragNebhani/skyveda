import React, { useState } from 'react';
import { View } from 'react-native';

import type { PlaceResult } from '@/lib/geo';
import { toProfile } from '@/lib/profile';
import type { Profile } from '@/lib/store';
import { C } from '@/theme';

import { DateInput, Field, Input, PlaceSearch, TimeInput } from './BirthForm';
import { Button, Chip, T } from './ui';

export const RELATIONS = ['Spouse', 'Partner', 'Child', 'Mother', 'Father', 'Sibling', 'Friend', 'Other'];

/** Birth-details form for another person (family kundli, match partner). */
export function PersonForm({ title, cta, defaultGender = 'female', relation: withRelation, onDone }: {
  title?: string; cta: string; defaultGender?: Profile['gender']; relation?: boolean; onDone: (p: Profile, relation: string) => void;
}) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Profile['gender']>(defaultGender);
  const [relation, setRelation] = useState(withRelation ? 'Spouse' : 'Partner');
  const [date, setDate] = useState({ d: '', m: '', y: '' });
  const [time, setTime] = useState({ h: '', min: '', pm: false });
  const [unknown, setUnknown] = useState(false);
  const [place, setPlace] = useState<PlaceResult>();
  const [error, setError] = useState('');
  const submit = () => {
    const p = toProfile({ name, gender, date, time, unknown, place });
    if (typeof p === 'string') return setError(p.replace('your', 'the').replace('Please enter the name', 'Please enter a name'));
    setError('');
    onDone(p, relation);
  };
  return (
    <View style={{ gap: 20 }}>
      {title ? <T v="h3">{title}</T> : null}
      <Field label="Name"><Input value={name} onChangeText={setName} placeholder="Full name" autoCapitalize="words" /></Field>
      <Field label="Gender">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['female', 'male'] as const).map((g) => <Chip key={g} tone="primary" label={g === 'female' ? 'Female' : 'Male'} active={gender === g} onPress={() => setGender(g)} />)}
        </View>
      </Field>
      {withRelation ? (
        <Field label="Relation">
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {RELATIONS.map((r) => <Chip key={r} tone="primary" label={r} active={relation === r} onPress={() => setRelation(r)} />)}
          </View>
        </Field>
      ) : null}
      <Field label="Date of birth"><DateInput value={date} onChange={setDate} /></Field>
      <Field label="Time of birth"><TimeInput value={time} onChange={setTime} unknown={unknown} setUnknown={setUnknown} /></Field>
      <Field label="Place of birth"><PlaceSearch value={place} onPick={setPlace} /></Field>
      {error ? <T v="small" color={C.danger}>{error}</T> : null}
      <Button title={cta} onPress={submit} />
    </View>
  );
}
