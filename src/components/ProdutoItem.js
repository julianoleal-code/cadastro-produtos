import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatarPreco } from '../utils/formatters';

export default function ProdutoItem({ produto, excluindo, onExcluir }) {
  const inicial = produto.nome?.trim()?.charAt(0)?.toUpperCase() || 'P';

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarTexto}>{inicial}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.nome} numberOfLines={2}>
          {produto.nome}
        </Text>
        <View style={styles.precoBadge}>
          <Text style={styles.preco}>{formatarPreco(produto.preco)}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.botaoExcluir, excluindo && styles.botaoDesabilitado]}
        onPress={() => onExcluir(produto)}
        disabled={excluindo}
        activeOpacity={0.75}
      >
        {excluindo ? (
          <ActivityIndicator size="small" color="#DC2626" />
        ) : (
          <Text style={styles.textoExcluir}>Excluir</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarTexto: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2563EB',
  },
  info: {
    flex: 1,
    marginRight: 10,
    alignItems: 'flex-start',
  },
  nome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 6,
  },
  precoBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  preco: {
    fontSize: 14,
    fontWeight: '700',
    color: '#047857',
  },
  botaoExcluir: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    minWidth: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoExcluir: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '700',
  },
});
