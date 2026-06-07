import { createSlice, createAsyncThunk, createEntityAdapter } from '@reduxjs/toolkit';
import { getContactService } from '../services';

const contactsAdapter = createEntityAdapter({
  selectId: (contact) => contact.id,
  sortComparer: (a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
});

const initialState = contactsAdapter.getInitialState({
  loading: false,
  error: null,
  searchQuery: '',
  category: 'all',
  sortBy: 'name',
  stats: {
    total: 0,
    byCategory: {},
    lastAdded: null,
  },
});

export const fetchContacts = createAsyncThunk('contacts/fetchContacts', async (options = {}, { getState }) => {
  const { category, sortBy, searchQuery } = getState().contacts;
  const mergedOptions = { 
    category, 
    sortBy, 
    search: searchQuery,
    ...options 
  };
  const contactService = getContactService();
  return await contactService.getAllContacts(mergedOptions);
});

export const fetchContactStats = createAsyncThunk('contacts/fetchContactStats', async () => {
  const contactService = getContactService();
  return await contactService.getContactStats();
});

export const fetchCategories = createAsyncThunk('contacts/fetchCategories', async () => {
  const contactService = getContactService();
  return await contactService.getCategories();
});

export const addContact = createAsyncThunk('contacts/addContact', async (contactData) => {
  const contactService = getContactService();
  return await contactService.createContact(contactData);
});

export const updateContact = createAsyncThunk('contacts/updateContact', async ({ id, changes }) => {
  const contactService = getContactService();
  const updatedContact = await contactService.updateContact(id, changes);
  return { id, changes: updatedContact };
});

export const deleteContact = createAsyncThunk('contacts/deleteContact', async (contactId) => {
  const contactService = getContactService();
  await contactService.deleteContact(contactId);
  return contactId;
});

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setCategory: (state, action) => {
      state.category = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    updateLastContact: (state, action) => {
      const { contactId, date } = action.payload;
      const contact = state.entities[contactId];
      if (contact) {
        contact.lastContact = date || new Date().toISOString().split('T')[0];
      }
    },
    addTag: (state, action) => {
      const { contactId, tag } = action.payload;
      const contact = state.entities[contactId];
      if (contact && !contact.tags.includes(tag)) {
        contact.tags.push(tag);
      }
    },
    removeTag: (state, action) => {
      const { contactId, tag } = action.payload;
      const contact = state.entities[contactId];
      if (contact) {
        contact.tags = contact.tags.filter((t) => t !== tag);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch contacts
      .addCase(fetchContacts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.loading = false;
        contactsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch contact stats
      .addCase(fetchContactStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchContactStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchContactStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Add contact
      .addCase(addContact.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addContact.fulfilled, (state, action) => {
        state.loading = false;
        contactsAdapter.addOne(state, action.payload);
      })
      .addCase(addContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Update contact
      .addCase(updateContact.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateContact.fulfilled, (state, action) => {
        state.loading = false;
        contactsAdapter.updateOne(state, {
          id: action.payload.id,
          changes: action.payload.changes,
        });
      })
      .addCase(updateContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Delete contact
      .addCase(deleteContact.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteContact.fulfilled, (state, action) => {
        state.loading = false;
        contactsAdapter.removeOne(state, action.payload);
      })
      .addCase(deleteContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { setSearchQuery, setCategory, setSortBy, updateLastContact, addTag, removeTag } = contactsSlice.actions;

// Selectors
export const {
  selectAll: selectAllContacts,
  selectById: selectContactById,
  selectIds: selectContactIds,
  selectEntities: selectContactEntities,
  selectTotal: selectTotalContacts,
} = contactsAdapter.getSelectors((state) => state.contacts);

export const selectFilteredContacts = (state) => {
  const contacts = selectAllContacts(state);
  const searchQuery = state.contacts.searchQuery.toLowerCase();
  const category = state.contacts.category;

  let filtered = contacts;

  if (searchQuery) {
    filtered = filtered.filter(
      (contact) =>
        `${contact.firstName} ${contact.lastName}`.toLowerCase().includes(searchQuery) ||
        contact.email.toLowerCase().includes(searchQuery) ||
        contact.company.toLowerCase().includes(searchQuery) ||
        contact.jobTitle.toLowerCase().includes(searchQuery) ||
        (contact.tags && contact.tags.some((tag) => tag.toLowerCase().includes(searchQuery)))
    );
  }

  if (category && category !== 'all') {
    filtered = filtered.filter((contact) => contact.category === category);
  }

  return filtered;
};

export const selectContactsLoading = (state) => state.contacts.loading;
export const selectContactsError = (state) => state.contacts.error;
export const selectContactsSearchQuery = (state) => state.contacts.searchQuery;
export const selectContactsCategory = (state) => state.contacts.category;
export const selectContactsSortBy = (state) => state.contacts.sortBy;
export const selectContactStats = (state) => state.contacts.stats;
export const selectContactCategories = (state) => state.contacts.categories;
export const selectContactsByTag = (state, tag) =>
  selectAllContacts(state).filter((contact) => contact.tags && contact.tags.includes(tag));

export default contactsSlice.reducer;