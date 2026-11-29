import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

type Snippet = {
    id: number;
    title: string;
    category: string;
    body: string;
};

const snippetsData: Snippet[] = [
    {
        id: 1,
        title: 'Saudação inicial',
        category: 'Atendimento',
        body: 'Olá! Aqui é do suporte. Pode me informar o município e uma descrição do problema?'
    },
    {
        id: 2,
        title: 'Solicitação de evidência',
        category: 'Diagnóstico',
        body: 'Para analisarmos melhor, envie print da tela com a mensagem de erro e o horário da ocorrência.'
    },
    {
        id: 3,
        title: 'Confirmação de resolução',
        category: 'Encerramento',
        body: 'Ajuste aplicado com sucesso. Consegue validar no seu ambiente e me confirmar, por favor?'
    }
];

export default function SnippetsScreen() {
    const [snippets, setSnippets] = useState<Snippet[]>(snippetsData);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formErrors, setFormErrors] = useState<{ title?: string; body?: string }>({});
    const [newSnippet, setNewSnippet] = useState({
        title: '',
        category: '',
        body: ''
    });

    const copiarSnippet = async (snippet: Snippet) => {
        await Clipboard.setStringAsync(snippet.body);
        setCopiedId(snippet.id);
        setTimeout(() => setCopiedId(null), 1500);
    };

    const salvarSnippet = () => {
        const nextErrors: { title?: string; body?: string } = {};
        if (!newSnippet.title.trim()) nextErrors.title = '⚠ Preencha o título do snippet.';
        if (!newSnippet.body.trim()) nextErrors.body = '⚠ Preencha o texto do snippet.';
        setFormErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        const snippetToSave: Snippet = {
            id: editingId ?? Date.now(),
            title: newSnippet.title.trim(),
            category: newSnippet.category.trim() || 'Sem categoria',
            body: newSnippet.body.trim()
        };

        setSnippets((prev) =>
            editingId
                ? prev.map((snippet) => (snippet.id === editingId ? snippetToSave : snippet))
                : [snippetToSave, ...prev]
        );

        setNewSnippet({ title: '', category: '', body: '' });
        setFormErrors({});
        setShowForm(false);
        setEditingId(null);
    };

    const abrirEdicao = (snippet: Snippet) => {
        setNewSnippet({
            title: snippet.title,
            category: snippet.category,
            body: snippet.body
        });
        setEditingId(snippet.id);
        setShowForm(true);
        setFormErrors({});
    };

    const renderSnippet = ({ item: snippet }: { item: Snippet }) => (
        <View style={styles.card}>
            <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                    <Text style={styles.title}>{snippet.title}</Text>
                    <Text style={styles.category}>{snippet.category}</Text>
                </View>

                <View style={styles.cardActions}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => abrirEdicao(snippet)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={`Editar snippet ${snippet.title}`}
                    >
                        <Text style={styles.iconButtonText}>✎</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.copyButton}
                        onPress={() => copiarSnippet(snippet)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={`Copiar snippet ${snippet.title}`}
                    >
                        <Text style={styles.copyButtonText}>
                            {copiedId === snippet.id ? 'Copiado!' : 'Copiar'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <Text style={styles.body}>{snippet.body}</Text>
        </View>
    );

    const renderCabecalho = () => (
        <View>
            <View style={styles.header}>
                <View style={styles.headerTopRow}>
                    <View>
                        <Text style={styles.headerSubtitle}>Respostas rápidas</Text>
                        <Text style={styles.headerTitle}>Snippets</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => setShowForm((prev) => !prev)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel="Criar novo snippet"
                    >
                        <Text style={styles.addButtonText}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {showForm && (
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>{editingId ? 'Editar snippet' : 'Novo snippet'}</Text>
                    <Text nativeID="snippet-title-label" style={styles.inputLabel}>Título</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Título"
                        placeholderTextColor="#4B5563"
                        accessibilityLabelledBy="snippet-title-label"
                        value={newSnippet.title}
                        onChangeText={(value) => {
                            setNewSnippet((prev) => ({ ...prev, title: value }));
                            if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: undefined }));
                        }}
                    />
                    {!!formErrors.title && (
                        <Text style={styles.inlineError} accessibilityLiveRegion="polite">{formErrors.title}</Text>
                    )}
                    <Text nativeID="snippet-category-label" style={styles.inputLabel}>Categoria</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Categoria"
                        placeholderTextColor="#4B5563"
                        accessibilityLabelledBy="snippet-category-label"
                        value={newSnippet.category}
                        onChangeText={(value) => setNewSnippet((prev) => ({ ...prev, category: value }))}
                    />
                    <Text nativeID="snippet-body-label" style={styles.inputLabel}>Texto do snippet</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Texto do snippet"
                        placeholderTextColor="#4B5563"
                        accessibilityLabelledBy="snippet-body-label"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        value={newSnippet.body}
                        onChangeText={(value) => {
                            setNewSnippet((prev) => ({ ...prev, body: value }));
                            if (formErrors.body) setFormErrors((prev) => ({ ...prev, body: undefined }));
                        }}
                    />
                    {!!formErrors.body && (
                        <Text style={styles.inlineError} accessibilityLiveRegion="polite">{formErrors.body}</Text>
                    )}
                    <View style={styles.formActions}>
                        <TouchableOpacity
                            style={[styles.formButton, styles.formButtonSecondary]}
                            onPress={() => {
                                setShowForm(false);
                                setEditingId(null);
                                setNewSnippet({ title: '', category: '', body: '' });
                                setFormErrors({});
                            }}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel="Cancelar edição ou criação do snippet"
                        >
                            <Text style={styles.formButtonSecondaryText}>Cancelar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.formButton}
                            onPress={salvarSnippet}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel="Salvar snippet"
                        >
                            <Text style={styles.formButtonText}>Salvar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );

    return (
        <FlatList
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            data={snippets}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderSnippet}
            ListHeaderComponent={renderCabecalho()}
            showsVerticalScrollIndicator={false}
        />
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    contentContainer: { paddingBottom: 24 },
    header: {
        backgroundColor: '#2563eb',
        paddingTop: 60,
        paddingHorizontal: 24,
        paddingBottom: 24,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        marginBottom: 16
    },
    headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    headerSubtitle: { fontSize: 14, color: '#FFFFFF' },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#ffffff', marginTop: 2 },
    addButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#1D4ED8',
        alignItems: 'center',
        justifyContent: 'center'
    },
    addButtonText: { color: '#DBEAFE', fontSize: 24, fontWeight: 'bold', lineHeight: 24 },
    formCard: {
        marginHorizontal: 16,
        marginBottom: 16,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        gap: 10
    },
    formTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
    inputLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginTop: 2 },
    input: {
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        paddingHorizontal: 12,
        paddingVertical: 10,
        minHeight: 48,
        color: '#0f172a'
    },
    textArea: { minHeight: 100 },
    formActions: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' },
    formButton: {
        backgroundColor: '#2563eb',
        borderRadius: 12,
        paddingHorizontal: 14,
        minHeight: 48,
        justifyContent: 'center',
        alignItems: 'center'
    },
    formButtonText: { color: '#ffffff', fontWeight: 'bold' },
    formButtonSecondary: { backgroundColor: '#e2e8f0' },
    formButtonSecondaryText: { color: '#334155', fontWeight: 'bold' },
    card: {
        backgroundColor: '#f3f4f6',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        marginHorizontal: 16,
        marginBottom: 12,
    },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
    cardInfo: { flex: 1 },
    cardActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
    category: { fontSize: 12, color: '#4B5563', backgroundColor: '#F3F4F6', alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginTop: 3 },
    iconButton: {
        width: 48,
        height: 48,
        borderRadius: 9,
        backgroundColor: '#e2e8f0',
        alignItems: 'center',
        justifyContent: 'center'
    },
    iconButtonText: { color: '#334155', fontSize: 16, fontWeight: 'bold', lineHeight: 16 },
    copyButton: {
        minWidth: 48,
        minHeight: 48,
        backgroundColor: '#2563eb',
        borderRadius: 10,
        paddingHorizontal: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    copyButtonText: { color: '#ffffff', fontSize: 12, fontWeight: 'bold' },
    body: { fontSize: 14, color: '#4b5563', marginTop: 10, lineHeight: 20 },
    inlineError: { color: '#B91C1C', fontSize: 12, fontWeight: '600' }
});