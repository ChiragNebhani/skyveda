import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { DateInput, Field, Input, PlaceSearch, TimeInput } from '@/components/BirthForm';
import { Button, Chip, Header, Screen, T, haptic } from '@/components/ui';
import type { PlaceResult } from '@/lib/geo';
import { toProfile } from '@/lib/profile';
import { useApp, type Profile } from '@/lib/store';
import { C } from '@/theme';

export default function EditProfile() {
  const p = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [y, m, d] = (p?.date ?? '--').split('-');
  const [hh, mm] = (p?.time ?? '12:00').split(':').map(Number);
  const [name, setName] = useState(p?.name ?? '');
  const [gender, setGender] = useState<Profile['gender']>(p?.gender ?? 'male');
  const [date, setDate] = useState({ d: d ?? '', m: m ?? '', y: y ?? '' });
  const [time, setTime] = useState({ h: String(hh % 12 || 12).padStart(2, '0'), min: String(mm).padStart(2, '0'), pm: hh >= 12 });
  const [unknown, setUnknown] = useState(!!p?.timeUnknown);
  const [place, setPlace] = useState<PlaceResult | undefined>(p ? { ...p.place, region: '' } : undefined);
  const [error, setError] = useState('');
  return (
    <Screen>
      <Header title="Birth details" subtitle="Your chart updates instantly" />
      <View style={{ gap: 20 }}>
        <Field label="Full name"><Input value={name} onChangeText={setName} /></Field>
        <Field label="Gender">
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['male', 'female', 'other'] as const).map((g) => <Chip key={g} label={g[0].toUpperCase() + g.slice(1)} active={gender === g} onPress={() => setGender(g)} />)}
          </View>
        </Field>
        <Field label="Date of birth"><DateInput value={date} onChange={setDate} /></Field>
        <Field label="Time of birth"><TimeInput value={time} onChange={setTime} unknown={unknown} setUnknown={setUnknown} /></Field>
        <Field label="Place of birth"><PlaceSearch value={place} onPick={setPlace} /></Field>
        {error ? <T v="small" color={C.danger}>{error}</T> : null}
        <Button title="Save" onPress={() => {
          const r = toProfile({ name, gender, date, time, unknown, place });
          if (typeof r === 'string') return setError(r);
          setProfile(r);
          useApp.setState({ veda: [] });
          haptic('success');
          router.back();
        }} />
      </View>
    </Screen>
  );
}
