import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';
import { useContacts } from '../hooks/useContacts';

const ContactsScreen = ({ navigation }) => {
  const {
    contacts,
    loading,
    error,
    searchQuery,
    loadContacts,
    createContact,
    editContact,
    removeContact,
    setSearch,
  } = useContacts();

  const [selectedContact, setSelectedContact] = useState(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  const handleAddContact = () => {
    // Créer un contact mock pour l'exemple
    const newContact = {
      firstName: 'Nouveau',
      lastName: 'Contact',
      email: 'nouveau@example.com',
      phone: '+33 6 00 00 00 00',
      company: 'Mjoulia',
      jobTitle: 'À définir',
      category: 'client',
      tags: ['nouveau'],
    };
    createContact(newContact);
  };

  const handleDeleteContact = (id) => {
    removeContact(id);
    if (selectedContact?.id === id) {
      setSelectedContact(null);
      setShowDetailPanel(false);
    }
  };

  const handleContactPress = (contact) => {
    setSelectedContact(contact);
    setShowDetailPanel(true);
  };

  const formatContactName = (contact) => {
    return `${contact.firstName} ${contact.lastName}`;
  };

  const getInitials = (contact) => {
    return `${contact.firstName[0]}${contact.lastName[0]}`.toUpperCase();
  };

  const renderContact = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.contactCard,
        selectedContact?.id === item.id && styles.contactCardSelected,
      ]}
      onPress={() => handleContactPress(item)}
    >
      <View style={styles.contactHeader}>
        <View style={[styles.avatar, { backgroundColor: item.avatarColor }]}>
          <Text style={styles.avatarText}>{getInitials(item)}</Text>
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{formatContactName(item)}</Text>
          <Text style={styles.contactRole}>{item.jobTitle}</Text>
          <Text style={styles.contactCompany}>{item.company}</Text>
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
          <Text style={styles.detailLabel}>Catégorie:</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        </View>
        {item.tags && item.tags.length > 0 && (
          <View style={styles.tags}>
            {item.tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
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

  // Calculer les statistiques
  const stats = {
    total: contacts.length,
    clients: contacts.filter(c => c.category === 'client').length,
    collaborators: contacts.filter(c => c.category === 'collaborator').length,
    suppliers: contacts.filter(c => c.category === 'supplier').length,
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Contacts</Text>
        <Button
          title="➕ Nouveau contact"
          onPress={handleAddContact}
          size="small"
          loading={loading}
        />
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un contact..."
          value={searchQuery}
          onChangeText={setSearch}
          placeholderTextColor={colors.textLight}
        />
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={() => loadContacts()}
        >
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.clients}</Text>
          <Text style={styles.statLabel}>Clients</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.collaborators}</Text>
          <Text style={styles.statLabel}>Collaborateurs</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{stats.suppliers}</Text>
          <Text style={styles.statLabel}>Fournisseurs</Text>
        </View>
      </View>

      {/* Contact List */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Chargement des contacts...</Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>Erreur de chargement</Text>
          <Text style={styles.errorSubtext}>{error}</Text>
          <Button title="Réessayer" onPress={loadContacts} />
        </View>
      ) : (
        <FlatList
          data={contacts}
          renderItem={renderContact}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshing={loading}
          onRefresh={loadContacts}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Selected Contact Details Panel */}
      {selectedContact && showDetailPanel && (
        <View style={styles.detailPanel}>
          <View style={styles.detailPanelHeader}>
            <Text style={styles.detailPanelTitle}>Détails du contact</Text>
            <TouchableOpacity onPress={() => setShowDetailPanel(false)}>
              <Text style={styles.closeButton}>×</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.detailPanelContent}>
            <View style={[styles.selectedAvatar, { backgroundColor: selectedContact.avatarColor }]}>
              <Text style={styles.selectedAvatarText}>{getInitials(selectedContact)}</Text>
            </View>
            <Text style={styles.selectedName}>{formatContactName(selectedContact)}</Text>
            <Text style={styles.selectedRole}>{selectedContact.jobTitle}</Text>
            <Text style={styles.selectedCompany}>{selectedContact.company}</Text>
            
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
                <Text style={styles.selectedDetailLabel}>Catégorie</Text>
                <Text style={styles.selectedDetailValue}>{selectedContact.category}</Text>
              </View>
              <View style={styles.selectedDetail}>
                <Text style={styles.selectedDetailLabel}>Ajouté le</Text>
                <Text style={styles.selectedDetailValue}>
                  {new Date(selectedContact.createdAt).toLocaleDateString('fr-FR')}
                </Text>
              </View>
            </View>
            
            {selectedContact.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.notesLabel}>Notes :</Text>
                <Text style={styles.notesText}>{selectedContact.notes}</Text>
              </View>
            )}
            
            <Button
              title="Modifier le contact"
              variant="outline"
              onPress={() => {
                // TODO: Implement edit modal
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  loadingText: {
    ...typography.body,
    color: colors.textLight,
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.heading3,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  errorSubtext: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.lg,
    textAlign: 'center',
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
    marginBottom: spacing.xs,
  },
  contactCompany: {
    ...typography.caption,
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
  categoryBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  categoryText: {
    ...typography.caption,
    color: colors.primary,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
  },
  tag: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  tagText: {
    ...typography.caption,
    color: colors.textLight,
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
    maxHeight: '70%',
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
    marginBottom: spacing.xs,
  },
  selectedCompany: {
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
  notesContainer: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  notesLabel: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.xs,
  },
  notesText: {
    ...typography.body,
    color: colors.text,
    fontStyle: 'italic',
  },
  editButton: {
    width: '100%',
  },
});

export default ContactsScreen;