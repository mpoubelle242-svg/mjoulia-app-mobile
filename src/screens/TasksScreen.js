import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';

const TasksScreen = ({ navigation }) => {
  const [tasks, setTasks] = useState([
    { id: '1', title: 'Finaliser le design system', description: 'Intégrer tous les composants du design system', completed: false, priority: 'high', dueDate: '2026-06-07', project: 'Mjoulia' },
    { id: '2', title: 'Réviser les wireframes', description: 'Valider les écrans avec l\'équipe UX', completed: true, priority: 'medium', dueDate: '2026-06-06', project: 'Mjoulia' },
    { id: '3', title: 'Appel client XYZ', description: 'Préparer l\'agenda et les questions', completed: false, priority: 'high', dueDate: '2026-06-08', project: 'Projet Alpha' },
    { id: '4', title: 'Préparer présentation', description: 'Créer slides pour la réunion de vendredi', completed: false, priority: 'low', dueDate: '2026-06-10', project: 'Projet Beta' },
    { id: '5', title: 'Écrire documentation', description: 'Documenter l\'API des composants', completed: false, priority: 'medium', dueDate: '2026-06-09', project: 'Mjoulia' },
  ]);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [modalVisible, setModalVisible] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium' });
  const [editingTask, setEditingTask] = useState(null);

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const handleSaveTask = () => {
    if (editingTask) {
      // Update existing task
      setTasks(tasks.map(task => 
        task.id === editingTask.id ? { ...editingTask, ...newTask } : task
      ));
    } else {
      // Add new task
      const task = {
        id: Date.now().toString(),
        ...newTask,
        completed: false,
        dueDate: '2026-06-12',
        project: 'Mjoulia',
      };
      setTasks([...tasks, task]);
    }
    setNewTask({ title: '', description: '', priority: 'medium' });
    setEditingTask(null);
    setModalVisible(false);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setNewTask({ title: task.title, description: task.description, priority: task.priority });
    setModalVisible(true);
  };

  const priorityColors = {
    high: colors.error,
    medium: colors.warning,
    low: colors.success,
  };

  const priorityLabels = {
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse',
  };

  const renderTask = ({ item }) => (
    <TouchableOpacity 
      style={styles.taskCard}
      onPress={() => toggleTask(item.id)}
      onLongPress={() => handleEditTask(item)}
    >
      <View style={styles.taskHeader}>
        <View style={[styles.priorityBadge, { backgroundColor: priorityColors[item.priority] }]}>
          <Text style={styles.priorityText}>{priorityLabels[item.priority]}</Text>
        </View>
        <TouchableOpacity onPress={() => deleteTask(item.id)} style={styles.deleteButton}>
          <Text style={styles.deleteText}>×</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.taskContent}>
        <Text style={[styles.taskTitle, item.completed && styles.taskCompleted]}>
          {item.title}
        </Text>
        <Text style={styles.taskDescription}>{item.description}</Text>
        
        <View style={styles.taskMeta}>
          <View style={styles.taskProject}>
            <Text style={styles.taskProjectText}>{item.project}</Text>
          </View>
          <Text style={styles.taskDue}>Échéance : {item.dueDate}</Text>
        </View>
      </View>

      <View style={styles.taskFooter}>
        <View style={styles.checkboxContainer}>
          <View style={[styles.checkbox, item.completed && styles.checkboxChecked]}>
            {item.completed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>
            {item.completed ? 'Terminée' : 'En cours'}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => handleEditTask(item)}
        >
          <Text style={styles.editButtonText}>Modifier</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tâches</Text>
        <Button
          title="➕ Nouvelle tâche"
          onPress={() => {
            setEditingTask(null);
            setNewTask({ title: '', description: '', priority: 'medium' });
            setModalVisible(true);
          }}
          size="small"
        />
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'all' && styles.filterActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            Toutes ({tasks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'active' && styles.filterActive]}
          onPress={() => setFilter('active')}
        >
          <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
            Actives ({tasks.filter(t => !t.completed).length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'completed' && styles.filterActive]}
          onPress={() => setFilter('completed')}
        >
          <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
            Terminées ({tasks.filter(t => t.completed).length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
      />

      {/* Add/Edit Task Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingTask ? 'Modifier la tâche' : 'Nouvelle tâche'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Titre de la tâche"
              value={newTask.title}
              onChangeText={(text) => setNewTask({ ...newTask, title: text })}
              placeholderTextColor={colors.textLight}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description"
              value={newTask.description}
              onChangeText={(text) => setNewTask({ ...newTask, description: text })}
              multiline
              numberOfLines={4}
              placeholderTextColor={colors.textLight}
            />
            
            <View style={styles.prioritySelector}>
              <Text style={styles.priorityLabel}>Priorité :</Text>
              {['low', 'medium', 'high'].map((priority) => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityOption,
                    newTask.priority === priority && {
                      backgroundColor: priorityColors[priority],
                    },
                  ]}
                  onPress={() => setNewTask({ ...newTask, priority })}
                >
                  <Text style={[
                    styles.priorityOptionText,
                    newTask.priority === priority && styles.priorityOptionTextActive,
                  ]}>
                    {priorityLabels[priority]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.modalButtons}>
              <Button
                title="Annuler"
                variant="text"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
              />
              <Button
                title={editingTask ? 'Mettre à jour' : 'Créer'}
                onPress={handleSaveTask}
                disabled={!newTask.title.trim()}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.heading1,
    color: colors.text,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    ...typography.bodySmall,
    color: colors.textLight,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  taskCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  priorityText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  deleteButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.error + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: 18,
    color: colors.error,
    fontWeight: 'bold',
  },
  taskContent: {
    marginBottom: spacing.md,
  },
  taskTitle: {
    ...typography.heading3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  taskDescription: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.sm,
  },
  taskMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskProject: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  taskProjectText: {
    ...typography.caption,
    color: colors.primary,
  },
  taskDue: {
    ...typography.caption,
    color: colors.textLight,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    ...typography.bodySmall,
    color: colors.textLight,
  },
  editButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  editButtonText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    ...typography.heading2,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  prioritySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  priorityLabel: {
    ...typography.body,
    color: colors.text,
    marginRight: spacing.md,
  },
  priorityOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  priorityOptionText: {
    ...typography.bodySmall,
    color: colors.text,
  },
  priorityOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
});

export default TasksScreen;