import { db } from './firebase.ts';
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    doc,
    getDoc,
    setDoc,
    writeBatch,
    orderBy,
    Timestamp,
    deleteDoc,
    updateDoc
} from 'firebase/firestore';
import type { UserProfileData, Contractor, SavedDocument, Project } from '../types.ts';

// --- Profile ---

export const getProfile = async (uid: string): Promise<Partial<UserProfileData> | null> => {
    const docRef = doc(db, "profiles", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return docSnap.data() as UserProfileData;
    }
    return null;
};

export const saveProfile = (uid: string, data: Partial<UserProfileData>): Promise<void> => {
    const docRef = doc(db, "profiles", uid);
    // Use setDoc with merge to create or update the document
    return setDoc(docRef, data, { merge: true });
};

// --- Contractors ---

export const getContractors = async (uid: string): Promise<Contractor[]> => {
    const q = query(collection(db, "contractors"), where("uid", "==", uid));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Contractor));
};

export const saveContractors = async (uid: string, updatedContractors: Contractor[]): Promise<Contractor[]> => {
    const batch = writeBatch(db);
    const existingContractors = await getContractors(uid);
    const updatedIds = new Set(updatedContractors.map(c => c.id));
    const finalContractors: Contractor[] = [];

    // Add or update contractors
    updatedContractors.forEach(contractor => {
        const docRef = contractor.id.startsWith('c_')
            ? doc(collection(db, 'contractors')) // New contractor
            : doc(db, 'contractors', contractor.id); // Existing contractor
        const contractorToSave = { ...contractor, uid, id: docRef.id };
        batch.set(docRef, contractorToSave);
        finalContractors.push(contractorToSave);
    });

    // Delete contractors that are no longer in the list
    existingContractors.forEach(existing => {
        if (!updatedIds.has(existing.id)) {
            const docRef = doc(db, 'contractors', existing.id);
            batch.delete(docRef);
        }
    });

    await batch.commit();
    return finalContractors;
};


// --- Projects ---

export const getProjects = async (uid: string): Promise<Project[]> => {
    const q = query(
        collection(db, "projects"),
        where("uid", "==", uid),
        orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
};

export const addProject = async (uid: string, name: string): Promise<string> => {
    const docRef = await addDoc(collection(db, "projects"), {
        uid,
        name,
        timestamp: Timestamp.now().toMillis(),
    });
    return docRef.id;
};


// --- Documents (History) ---

export const getAllDocuments = async (uid: string): Promise<SavedDocument[]> => {
    const q = query(
        collection(db, "history"),
        where("uid", "==", uid),
        orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavedDocument));
};

export const getProjectDocuments = async (uid: string, projectId: string): Promise<SavedDocument[]> => {
    const q = query(
        collection(db, "history"),
        where("uid", "==", uid),
        where("projectId", "==", projectId),
        orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavedDocument));
}

export const addHistoryItem = async (uid: string, item: Omit<SavedDocument, 'id' | 'projectId'>, projectId: string): Promise<string> => {
    const docRef = await addDoc(collection(db, "history"), { ...item, uid, projectId });
    return docRef.id;
};

export const deleteDocument = async (docId: string): Promise<void> => {
    const docRef = doc(db, "history", docId);
    await deleteDoc(docRef);
};

export const moveDocument = async (docId: string, newProjectId: string): Promise<void> => {
    const docRef = doc(db, "history", docId);
    await updateDoc(docRef, {
        projectId: newProjectId
    });
};

export const clearHistory = async (uid: string): Promise<void> => {
    const q = query(collection(db, "history"), where("uid", "==", uid));
    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);
    querySnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });
    return batch.commit();
};

// --- Document Requests ---

export const addDocumentRequest = async (uid: string | null, request: string): Promise<void> => {
    await addDoc(collection(db, "document_requests"), {
        uid: uid || 'guest',
        request,
        timestamp: Timestamp.now(),
        status: 'new'
    });
};