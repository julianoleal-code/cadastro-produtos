import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ProdutoItem from './src/components/ProdutoItem';
import {
  criarProduto,
  excluirProduto,
  listarProdutos,
} from './src/services/database';
import { parsePreco } from './src/utils/formatters';

function TelaCadastroProdutos() {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [campoFocado, setCampoFocado] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState(null);

  const carregarProdutos = useCallback(async ({ silencioso = false } = {}) => {
    try {
      setErro(null);
      if (!silencioso) {
        setCarregandoLista(true);
      }
      const dados = await listarProdutos();
      setProdutos(dados);
    } catch (err) {
      setErro(err?.message || 'Não foi possível carregar os produtos.');
    } finally {
      setCarregandoLista(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    carregarProdutos();
  }, [carregarProdutos]);

  const handleRefresh = () => {
    setAtualizando(true);
    carregarProdutos({ silencioso: true });
  };

  const mostrarAviso = (titulo, mensagem) => {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
    } else {
      Alert.alert(titulo, mensagem);
    }
  };

  const handleSalvar = async () => {
    const nomeLimpo = nome.trim();
    const precoNumerico = parsePreco(preco);

    if (!nomeLimpo) {
      mostrarAviso('Campo obrigatório', 'Informe o nome do produto.');
      return;
    }

    if (precoNumerico === null) {
      mostrarAviso(
        'Preço inválido',
        'Informe um preço válido maior que zero (ex: 49,90).'
      );
      return;
    }

    try {
      setSalvando(true);
      setErro(null);
      await criarProduto(nomeLimpo, precoNumerico);
      setNome('');
      setPreco('');
      Keyboard.dismiss();
      await carregarProdutos({ silencioso: true });
    } catch (err) {
      const mensagem = err?.message || 'Erro ao salvar produto no banco.';
      setErro(mensagem);
      mostrarAviso('Erro ao salvar', mensagem);
    } finally {
      setSalvando(false);
    }
  };

  const executarExclusao = async (id) => {
    try {
      setExcluindoId(id);
      setErro(null);
      await excluirProduto(id);
      await carregarProdutos({ silencioso: true });
    } catch (err) {
      const mensagem = err?.message || 'Erro ao excluir produto do banco.';
      setErro(mensagem);
      mostrarAviso('Erro ao excluir', mensagem);
    } finally {
      setExcluindoId(null);
    }
  };

  const handleExcluir = (produto) => {
    if (Platform.OS === 'web') {
      const confirmado = window.confirm(
        `Deseja excluir o produto "${produto.nome}"?`
      );
      if (confirmado) {
        executarExclusao(produto.id);
      }
      return;
    }

    Alert.alert(
      'Excluir produto',
      `Deseja realmente excluir "${produto.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => executarExclusao(produto.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.titulo}>Cadastro de Produtos</Text>
          <Text style={styles.subtitulo}>
            Adicione e gerencie seus produtos
          </Text>
        </View>

        {/* Formulário de cadastro */}
        <View style={styles.formulario}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={[
              styles.input,
              campoFocado === 'nome' && styles.inputFocado,
            ]}
            placeholder="Ex: Teclado Mecânico"
            placeholderTextColor="#94A3B8"
            value={nome}
            onChangeText={setNome}
            onFocus={() => setCampoFocado('nome')}
            onBlur={() => setCampoFocado(null)}
            returnKeyType="next"
            editable={!salvando}
          />

          <Text style={styles.label}>Preço</Text>
          <View
            style={[
              styles.precoInputWrapper,
              campoFocado === 'preco' && styles.inputFocado,
            ]}
          >
            <Text style={styles.prefixoMoeda}>R$</Text>
            <TextInput
              style={styles.precoInput}
              placeholder="0,00"
              placeholderTextColor="#94A3B8"
              value={preco}
              onChangeText={setPreco}
              onFocus={() => setCampoFocado('preco')}
              onBlur={() => setCampoFocado(null)}
              keyboardType="decimal-pad"
              returnKeyType="done"
              onSubmitEditing={handleSalvar}
              editable={!salvando}
            />
          </View>

          <TouchableOpacity
            style={[styles.botaoSalvar, salvando && styles.botaoDesabilitado]}
            onPress={handleSalvar}
            disabled={salvando}
            activeOpacity={0.85}
          >
            {salvando ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.textoBotaoSalvar}>Salvar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Aviso de erro de conexão/configuração */}
        {erro && (
          <View style={styles.erroBox}>
            <Text style={styles.erroTexto}>{erro}</Text>
            <TouchableOpacity
              style={styles.botaoTentarNovamente}
              onPress={() => carregarProdutos()}
            >
              <Text style={styles.textoTentarNovamente}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Cabeçalho da lista */}
        <View style={styles.listaHeader}>
          <Text style={styles.listaTitulo}>Produtos Salvos</Text>
          <View style={styles.contadorBadge}>
            <Text style={styles.listaContador}>
              {produtos.length} {produtos.length === 1 ? 'item' : 'itens'}
            </Text>
          </View>
        </View>

        {/* Lista de produtos com FlatList */}
        {carregandoLista ? (
          <View style={styles.estadoCentro}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.textoEstado}>Carregando produtos...</Text>
          </View>
        ) : (
          <FlatList
            data={produtos}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ProdutoItem
                produto={item}
                excluindo={excluindoId === item.id}
                onExcluir={handleExcluir}
              />
            )}
            contentContainerStyle={
              produtos.length === 0
                ? styles.listaVaziaContainer
                : styles.listaContent
            }
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshing={atualizando}
            onRefresh={handleRefresh}
            ListEmptyComponent={
              <View style={styles.vazioCard}>
                <Text style={styles.textoEstado}>
                  Nenhum produto cadastrado ainda
                </Text>
                <Text style={styles.textoEstadoSecundario}>
                  Preencha o nome e o preço acima e toque em "Salvar".
                </Text>
              </View>
            }
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TelaCadastroProdutos />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  header: {
    marginBottom: 18,
  },
  titulo: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 3,
  },
  formulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 14,
  },
  precoInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  prefixoMoeda: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
    marginRight: 8,
  },
  precoInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  inputFocado: {
    borderColor: '#2563EB',
    backgroundColor: '#FFFFFF',
  },
  botaoSalvar: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },
  botaoDesabilitado: {
    opacity: 0.65,
  },
  textoBotaoSalvar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  erroBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  erroTexto: {
    color: '#991B1B',
    fontSize: 13,
    lineHeight: 18,
  },
  botaoTentarNovamente: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  textoTentarNovamente: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  listaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listaTitulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  contadorBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  listaContador: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
  listaContent: {
    paddingBottom: 24,
  },
  listaVaziaContainer: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  vazioCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estadoCentro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  textoEstado: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
  },
  textoEstadoSecundario: {
    marginTop: 6,
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
  },
});
