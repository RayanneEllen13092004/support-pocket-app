import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { apiFetch, readJsonResponse } from '@/services/api';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = width * 0.85;

export default function KanbanScreen() {
    const [novaTarefa, setNovaTarefa] = useState('');
    const [loading, setLoading] = useState(false);
    const [taskFormError, setTaskFormError] = useState<string | null>(null);

    // Tipagem <any> adicionada para resolver o erro "task: never"
    const [tarefas, setTarefas] = useState<any>({
        todo: [],
        doing: [],
        done: []
    });

    // Estados para controle de edição com tipagem
    const [editingTaskId, setEditingTaskId] = useState<any>(null);
    const [editedTaskTitle, setEditedTaskTitle] = useState('');

    const carregarKanban = async () => {
        try {
            const response = await apiFetch('/api/kanban');
            if (response.ok) {
                const data = await readJsonResponse(response);
                setTarefas(data);
            }
        } catch (error) {
            console.error('Erro ao carregar kanban:', error);
        }
    };

    useEffect(() => {
        carregarKanban();
    }, []);

    const adicionarTarefa = async () => {
        if (!novaTarefa.trim()) {
            setTaskFormError('⚠ Digite o nome da tarefa para adicionar.');
            return;
        }
        setTaskFormError(null);
        setLoading(true);
        try {
            const response = await apiFetch('/api/kanban', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: novaTarefa, status: 'todo' })
            });

            if (response.ok) {
                setNovaTarefa('');
                setTaskFormError(null);
                carregarKanban();
            } else {
                const payload = await readJsonResponse(response).catch(() => ({ message: 'Erro desconhecido' }));
                setTaskFormError(`⚠ ${payload.message || 'Não foi possível adicionar a tarefa.'}`);
                Alert.alert('Erro', payload.message || 'Não foi possível adicionar a tarefa.');
            }
        } catch (error) {
            setTaskFormError('⚠ Falha de conexão. Tente novamente.');
            Alert.alert('Erro de Conexão', 'Falha ao comunicar com o servidor.');
        } finally {
            setLoading(false);
        }
    };

    const mudarStatus = async (id: any, novoStatus: string) => {
        try {
            const response = await apiFetch(`/api/kanban/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: novoStatus })
            });
            if (response.ok) carregarKanban();
            else Alert.alert('Erro', 'Não foi possível atualizar o status da tarefa.');
        } catch (error) {
            Alert.alert('Erro', 'Falha de conexão ao tentar atualizar o status.');
        }
    };

    // FUNÇÃO: Excluir
    const excluirTarefa = (id: any) => {
        Alert.alert(
            'Confirmar Exclusão',
            'Tem certeza que deseja apagar este chamado?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Excluir',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await apiFetch(`/api/kanban/${id}`, { method: 'DELETE' });
                            if (response.ok) carregarKanban();
                            else Alert.alert('Erro', 'Não foi possível excluir a tarefa.');
                        } catch (error) {
                            Alert.alert('Erro', 'Falha de conexão ao tentar excluir.');
                        }
                    }
                }
            ]
        );
    };

    // FUNÇÃO: Salvar Edição
    const salvarEdicao = async (id: any) => {
        if (!editedTaskTitle.trim()) {
            setEditingTaskId(null);
            return;
        }
        try {
            const response = await apiFetch(`/api/kanban/${id}`, {
                method: 'PUT', // ou PATCH dependendo da sua API Laravel
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: editedTaskTitle })
            });

            if (response.ok) {
                setEditingTaskId(null);
                carregarKanban();
            } else {
                Alert.alert('Erro', 'Não foi possível editar a tarefa.');
            }
        } catch (error) {
            Alert.alert('Erro', 'Falha de conexão ao tentar editar.');
        }
    };

    const iniciarEdicao = (task: any) => {
        setEditingTaskId(task.id);
        setEditedTaskTitle(task.title);
    };

    // Renderizador de Card (Evita repetição de código)
    const renderTaskCard = (task: any, isDoneCol: boolean = false) => {
        const isEditing = editingTaskId === task.id;

        return (
            <View key={task.id} style={styles.taskCard}>
                {isEditing ? (
                    <View>
                        <TextInput
                            style={styles.editInput}
                            value={editedTaskTitle}
                            onChangeText={setEditedTaskTitle}
                            autoFocus
                        />
                        <View style={styles.editActions}>
                            <TouchableOpacity onPress={() => setEditingTaskId(null)} style={styles.editActionButton}>
                                <Text style={styles.cancelText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => salvarEdicao(task.id)} style={styles.editActionButton}>
                                <Text style={styles.saveText}>Salvar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View>
                        <View style={styles.cardHeader}>
                            <View style={styles.taskTitleContainer}>
                                <Text style={[styles.taskTitle, isDoneCol && styles.taskTitleDone]}>
                                    {task.title}
                                </Text>
                            </View>
                            <View style={styles.cardTopActions}>
                                <TouchableOpacity
                            onPress={() => iniciarEdicao(task)}
                            accessibilityRole="button"
                            accessibilityLabel={`Editar tarefa ${task.title}`}
                            style={styles.cardIconButton}
                        >
                                    <Text style={styles.actionIconText}>✎</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => excluirTarefa(task.id)}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Excluir tarefa ${task.title}`}
                                    style={styles.cardIconButtonDelete}
                                >
                                    <Text style={styles.actionIconTextDelete}>✕</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.cardActions}>
                            {task.status === 'todo' && <View />}
                            {task.status !== 'todo' && (
                                <TouchableOpacity
                                    onPress={() => mudarStatus(task.id, task.status === 'done' ? 'doing' : 'todo')}
                                    style={styles.moveButton}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${task.status === 'done' ? 'Reabrir' : 'Voltar'} tarefa ${task.title}`}
                                >
                                    <Text style={styles.moveButtonText}>{task.status === 'done' ? '← Reabrir' : '← Voltar'}</Text>
                                </TouchableOpacity>
                            )}

                            {task.status !== 'done' && (
                                <TouchableOpacity
                                    onPress={() => mudarStatus(task.id, task.status === 'todo' ? 'doing' : 'done')}
                                    style={task.status === 'todo' ? styles.moveButtonAdvance : styles.moveButtonDone}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${task.status === 'todo' ? 'Avançar' : 'Concluir'} tarefa ${task.title}`}
                                >
                                    <Text style={task.status === 'todo' ? styles.moveButtonAdvanceText : styles.moveButtonDoneText}>
                                        {task.status === 'todo' ? 'Avançar →' : 'Concluir ✓'}
                                    </Text>
                                </TouchableOpacity>
                            )}
                            {task.status === 'done' && <View />}
                        </View>
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Meu Kanban</Text>
                <Text style={styles.headerSubtitle}>Organize seus chamados escolares</Text>
                <Text nativeID="kanban-task-name-label" style={styles.inputLabel}>Nome da tarefa</Text>
                <View style={styles.formContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Nova tarefa..."
                        placeholderTextColor="#6B7280"
                        accessibilityLabelledBy="kanban-task-name-label"
                        value={novaTarefa}
                        onChangeText={(value) => {
                            setNovaTarefa(value);
                            if (taskFormError) setTaskFormError(null);
                        }}
                    />
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={adicionarTarefa}
                        disabled={loading}
                        accessibilityRole="button"
                        accessibilityLabel="Adicionar nova tarefa"
                    >
                        {loading ? (
                            <>
                                <ActivityIndicator color="#DBEAFE" size="small" />
                                <Text style={styles.addButtonText}>Adicionando tarefa</Text>
                            </>
                        ) : <Text style={styles.addButtonText}>+ Adicionar</Text>}
                    </TouchableOpacity>
                </View>
                {!!taskFormError && (
                    <View style={styles.fieldErrorBox}>
                        <Text style={styles.fieldError} accessibilityLiveRegion="polite">{taskFormError}</Text>
                    </View>
                )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={COLUMN_WIDTH + 16} decelerationRate="fast" contentContainerStyle={styles.scrollContent}>

                <View style={[styles.column, styles.colTodo]}>
                    <View style={styles.columnHeader}>
                        <Text style={[styles.columnTitle, { color: '#475569' }]}>A FAZER</Text>
                        <View style={[styles.badge, { backgroundColor: '#f1f5f9' }]}><Text style={[styles.badgeText, { color: '#475569' }]}>{tarefas.todo?.length || 0}</Text></View>
                    </View>
                    <ScrollView
                        style={styles.taskList}
                        showsVerticalScrollIndicator={false}
                        accessibilityLabel={`Lista da coluna A fazer`}
                    >
                        {tarefas.todo?.map((task: any) => renderTaskCard(task))}
                        {(tarefas.todo?.length || 0) === 0 && <Text style={styles.emptyColumnText}>Nenhuma tarefa aqui</Text>}
                    </ScrollView>
                </View>

                <View style={[styles.column, styles.colDoing]}>
                    <View style={styles.columnHeader}>
                        <Text style={[styles.columnTitle, { color: '#1d4ed8' }]}>EM ANDAMENTO</Text>
                        <View style={[styles.badge, { backgroundColor: '#dbeafe' }]}><Text style={[styles.badgeText, { color: '#1d4ed8' }]}>{tarefas.doing?.length || 0}</Text></View>
                    </View>
                    <ScrollView
                        style={styles.taskList}
                        showsVerticalScrollIndicator={false}
                        accessibilityLabel={`Lista da coluna Em andamento`}
                    >
                        {tarefas.doing?.map((task: any) => renderTaskCard(task))}
                        {(tarefas.doing?.length || 0) === 0 && <Text style={styles.emptyColumnText}>Nenhuma tarefa aqui</Text>}
                    </ScrollView>
                </View>

                <View style={[styles.column, styles.colDone]}>
                    <View style={styles.columnHeader}>
                        <Text style={[styles.columnTitle, { color: '#047857' }]}>CONCLUÍDO</Text>
                        <View style={[styles.badge, { backgroundColor: '#d1fae5' }]}><Text style={[styles.badgeText, { color: '#047857' }]}>{tarefas.done?.length || 0}</Text></View>
                    </View>
                    <ScrollView
                        style={styles.taskList}
                        showsVerticalScrollIndicator={false}
                        accessibilityLabel={`Lista da coluna Concluído`}
                    >
                        {tarefas.done?.map((task: any) => renderTaskCard(task, true))}
                        {(tarefas.done?.length || 0) === 0 && <Text style={styles.emptyColumnText}>Nenhuma tarefa aqui</Text>}
                    </ScrollView>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { backgroundColor: '#2563eb', paddingTop: 60, paddingHorizontal: 24, paddingBottom: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5, marginBottom: 16 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#ffffff' },
    headerSubtitle: { fontSize: 14, color: '#FFFFFF', marginTop: 4 },
    inputLabel: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', marginTop: 12, marginBottom: 8 },
    formContainer: { flexDirection: 'row', marginTop: 16, gap: 8 },
    input: { flex: 1, minHeight: 48, backgroundColor: '#ffffff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#1e293b' },
    addButton: { backgroundColor: '#1D4ED8', borderRadius: 12, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center', alignItems: 'center', minWidth: 48 },
    addButtonText: { color: '#DBEAFE', fontWeight: 'bold', fontSize: 14 },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 16 },
    column: { width: COLUMN_WIDTH, borderRadius: 24, padding: 16, borderWidth: 1, maxHeight: '100%' },
    colTodo: { backgroundColor: '#ffffff', borderColor: '#e2e8f0' },
    colDoing: { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' },
    colDone: { backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' },
    columnHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    columnTitle: { fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    badgeText: { fontSize: 12, fontWeight: 'bold' },
    taskList: { flex: 1 },
    emptyColumnText: { color: '#4B5563', fontSize: 13, paddingVertical: 10 },
    taskCard: { backgroundColor: '#ffffff', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },

    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    taskTitleContainer: { flex: 1, paddingRight: 12 },
    taskTitle: { fontSize: 14, fontWeight: '600', color: '#1e293b', marginBottom: 8 },
    taskTitleDone: { textDecorationLine: 'line-through', color: '#4B5563' },
    cardTopActions: { flexDirection: 'row', gap: 4 },
    cardIconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    cardIconButtonDelete: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    actionIconText: { fontSize: 16, color: '#4B5563' },
    actionIconTextDelete: { fontSize: 16, color: '#B91C1C' },

    editInput: { borderBottomWidth: 1, borderBottomColor: '#2563eb', fontSize: 14, color: '#1e293b', paddingVertical: 4, minHeight: 48, marginBottom: 12 },
    editActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16 },
    editActionButton: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center' },
    cancelText: { color: '#64748b', fontSize: 13, fontWeight: 'bold' },
    saveText: { color: '#2563eb', fontSize: 13, fontWeight: 'bold' },

    cardActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },
    moveButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
    moveButtonText: { fontSize: 12, color: '#1D4ED8', fontWeight: 'bold' },
    moveButtonAdvance: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: '#1D4ED8', borderRadius: 8 },
    moveButtonAdvanceText: { fontSize: 12, color: '#DBEAFE', fontWeight: 'bold' },
    moveButtonDone: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: '#d1fae5', borderRadius: 8 },
    moveButtonDoneText: { fontSize: 12, color: '#047857', fontWeight: 'bold' },
    fieldErrorBox: {
        marginTop: 8,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    fieldError: { color: '#B91C1C', fontSize: 12, fontWeight: '600' }
});