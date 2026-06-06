import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';

const ContactsScreen = ({ navigation }) => {
  const [contacts, setContacts] = useState([
    { id: '1', name: 'Alexandre Martin', email: 'alex@example.com', phone: '+33 6 12 34 56 78', role: 'Client', project: 'Projet Alpha', avatarColor: '#6C63FF' },
    { id: '2', name: 'Sophie Lefebvre', email: 'sophie@example.com', phone: '+33 6 23 45 67 89', role: 'Designer', project: 'Mjoulia', avatarColor: '#FF6584' },
    { id: '3', name: 'Thomas Dubois', email: 'thomas@example.com', phone: '+33 6 34 56 78 90', role: 'Développeur', project: 'Projet Beta', avatarColor: '#00B894' },
    { id: '4', name: 'Julie Moreau', email: 'julie@example.com', phone: '+33 6 45 67 89 01', role: 'Product Owner', project: 'Mjoulia', avatarColor: '#0984E3' },
    { id: '5', name: 'David Petit', email: 'david@example.com', phone: '+33 6 56 78 90 12', role: 'Client', project: 'Projet Gamma', avatarColor: '#FDCB6E' },
    { id: '6', name: 'Marie Lambert', email: 'marie@example.com', phone: '+33 6 67 89 01 23', role: 'QA', project: 'Mjoulia', avatarColor: '#E17055' },
  ]);
  const [search, setSearch] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(search.toLowerCase()) ||
    contact.email.toLowerCase().includes(search.toLowerCase()) ||
    contact.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddContact = () => {
    // In a real app, this would open a form
    const newContact = {
      id: Date.now().toString(),
      name: 'Nouveau contact',
      email: 'nouveau@example.com',
      phone: '+33 6 00 00 00 00',
      role: 'À définir',
      project: 'Mjoulia',
      avatarColor: colors.primary,
    };
    setContacts([...contacts, newContact]);
  };

  const handleDeleteContact = (id) => {
    setContacts(contacts.filter(contact => contact.id !== id));
    if (selectedContact?.id === id) {
      setSelectedContact(null);
    }
  };

  const renderContact = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.contactCard,
        selectedContact?.id === item.id && styles.contactCardSelected,
      ]}
      onPress={() => setSelectedContact(item)}
    >
      <View style={styles.contactHeader}>
        <View style={[styles.avatar, { backgroundColor: item.avatarColor }]}>
          <Text style={styles.avatarText}>
            {item.name.split(' ').map(n => n[0]).join('')}
          </Text>
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.contactRole}>{item.role}</Text>
        </View>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteContact(item.id)}
        >
          <Text style={styles.actionButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.contactDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Email:</Text>
          <Text style={styles.detailValue}>{item.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Téléphone:</Text>
          <Text style={styles.detailValue}>{item.phone}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Projet:</Text>
          <View style={styles.projectBadge}>
            <Text style={styles.projectText}>{item.project}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.contactActions}>
        <TouchableOpacity style={styles.iconButton}>
          <Text style={styles.iconButtonText}>📧</Text>
          <Text style={styles.iconButtonLabel}>Email</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Text style={styles.iconButtonText}>📞</Text>
          <Text style={styles.iconButtonLabel}>Appeler</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Text style={styles.iconButtonText}>💬</Text>
          <Text style={styles.iconButtonLabel}>Message</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
          <Text style={styles.iconButtonText}>📋</Text>
          <Text style={styles.iconButtonLabel}>Tâches</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Contacts</Text>
        <Button
          title="➕ Nouveau contact"
          onPress={handleAddContact}
          size="small"
        />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un contact..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={colors.textLight}
        />
        <TouchableOpacity style={styles.searchButton}>
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{contacts.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {contacts.filter(c => c.role === 'Client').length}
          </Text>
          <Text style={styles.statLabel}>Clients</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {contacts.filter(c => c.project === 'Mjoulia').length}
          </Text>
          <Text style={styles.statLabel}>Équipe</Text>
        </View>
        <TouchableOpacity style={styles.stat}>
          <Text style={styles.statValue}>📊</Text>
          <Text style={styles.statLabel}>Rapport</Text>
        </TouchableOpacity>
      </View>

      {/* Contact List */}
      <FlatList
        data={filteredContacts}
        renderItem={renderContact}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Selected Contact Details */}
      {selectedContact && (
        <View style={styles.detailPanel}>
          <View style={styles.detailPanelHeader}>
            <Text style={styles.detailPanelTitle}>Détails du contact</Text>
            <TouchableOpacity onPress={() => setSelectedContact(null)}>
              <Text style={styles.closeButton}>×</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.detailPanelContent}>
            <View style={styles.selectedAvatar}>
              <Text style={styles.selectedAvatarText}>
                {selectedContact.name.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
            <Text style={styles.selectedName}>{selectedContact.name}</Text>
            <Text style={styles.selectedRole}>{selectedContact.role}</Text>
            
            <View style={styles.selectedDetails}>
              <View style={styles.selectedDetail}>
                <Text style={styles.selectedDetailLabel}>Email</Text>
                <Text style={styles.selectedDetailValue}>{selectedContact.email}</Text>
              </View>
              <View style={styles.selectedDetail}>
                <Text style={styles.selectedDetailLabel}>Téléphone</Text>
                <Text style={styles.selectedDetailValue}>{selectedContact.phone}</Text>
              </View>
              <View style={styles.selectedDetail}>
                <Text style={styles.selectedDetailLabel}>Projet</Text>
                <Text style={styles.selectedDetailValue}>{selectedContact.project}</Text>
              </View>
            </View>
            
            <Button
              title="Modifier le contact"
              variant="outline"
              onPress={() => {
                // TODO: Implement edit
              }}
              style={styles.editButton}
            />
          </View>
        </View>
      )}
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
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 16,
    marginRight: spacing.sm,
  },
  searchButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  stats: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
  },
  statValue: {
    ...typography.heading2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textLight,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  contactCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '08',
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.heading3,
    color: '#FFFFFF',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    ...typography.heading3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  contactRole: {
    ...typography.bodySmall,
    color: colors.textLight,
  },
  actionButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.error + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 18,
    color: colors.error,
    fontWeight: 'bold',
  },
  contactDetails: {
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  detailLabel: {
    ...typography.bodySmall,
    color: colors.textLight,
    width: 80,
  },
  detailValue: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  projectBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  projectText: {
    ...typography.caption,
    color: colors.primary,
  },
  contactActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  iconButton: {
    alignItems: 'center',
    padding: spacing.xs,
  },
  iconButtonText: {
    fontSize: 20,
    marginBottom: spacing.xs,
  },
  iconButtonLabel: {
    ...typography.caption,
    color: colors.textLight,
  },
  detailPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    maxHeight: '50%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  detailPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  detailPanelTitle: {
    ...typography.heading2,
    color: colors.text,
  },
  closeButton: {
    fontSize: 28,
    color: colors.textLight,
    lineHeight: 28,
  },
  detailPanelContent: {
    alignItems: 'center',
  },
  selectedAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  selectedAvatarText: {
    ...typography.heading1,
    color: '#FFFFFF',
  },
  selectedName: {
    ...typography.heading2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  selectedRole: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.lg,
  },
  selectedDetails: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  selectedDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  selectedDetailLabel: {
    ...typography.body,
    color: colors.textLight,
  },
  selectedDetailValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  editButton: {
    width: '100%',
  },
});

export default ContactsScreen;