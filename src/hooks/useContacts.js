import { useDispatch, useSelector } from 'react-redux';
import {
  fetchContacts,
  addContact,
  updateContact,
  deleteContact,
  setSearchQuery,
  updateLastContact,
  addTag,
  removeTag,
  selectFilteredContacts,
  selectContactsLoading,
  selectContactsError,
  selectContactsSearchQuery,
  selectContactById,
  selectContactsByTag,
} from '../store/contactsSlice';

export const useContacts = () => {
  const dispatch = useDispatch();

  const contacts = useSelector(selectFilteredContacts);
  const loading = useSelector(selectContactsLoading);
  const error = useSelector(selectContactsError);
  const searchQuery = useSelector(selectContactsSearchQuery);

  const loadContacts = () => dispatch(fetchContacts());
  const createContact = (contactData) => dispatch(addContact(contactData));
  const editContact = (id, changes) => dispatch(updateContact({ id, changes }));
  const removeContact = (id) => dispatch(deleteContact(id));
  const setSearch = (query) => dispatch(setSearchQuery(query));
  const updateContactLastContact = (contactId, date) =>
    dispatch(updateLastContact({ contactId, date }));
  const addContactTag = (contactId, tag) => dispatch(addTag({ contactId, tag }));
  const removeContactTag = (contactId, tag) => dispatch(removeTag({ contactId, tag }));

  const getContactById = (id) => useSelector((state) => selectContactById(state, id));
  const getContactsByTag = (tag) => useSelector((state) => selectContactsByTag(state, tag));

  return {
    contacts,
    loading,
    error,
    searchQuery,
    loadContacts,
    createContact,
    editContact,
    removeContact,
    setSearch,
    updateContactLastContact,
    addContactTag,
    removeContactTag,
    getContactById,
    getContactsByTag,
  };
};