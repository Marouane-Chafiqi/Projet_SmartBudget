import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Transaction } from '../models/types';
import { montant, VERT, ROUGE } from '../utils/format';

interface Props {
  transaction: Transaction;
  onPress: () => void;
  onLongPress?: () => void;
}

export default function LigneTransaction({ transaction, onPress, onLongPress }: Props) {
  const estRevenu = transaction.type === 'INCOME';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: transaction.color + '33',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <MaterialCommunityIcons name={transaction.icon as any} size={22} color={transaction.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyLarge">{transaction.title}</Text>
        <Text variant="bodySmall">
          {transaction.category_name} · {transaction.date}
        </Text>
      </View>
      <Text style={{ color: estRevenu ? VERT : ROUGE, fontWeight: 'bold' }}>
        {estRevenu ? '+' : '-'}
        {montant(transaction.amount)}
      </Text>
    </Pressable>
  );
}
