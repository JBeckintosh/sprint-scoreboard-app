import { getDoc, doc, writeBatch, setDoc } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

// Current user tracking
let currentUser = 'james';

// Function to calculate and update total for a row
function updateRowTotal(row) {
    const overdueTickets = parseInt(row.querySelectorAll('.numeric-field')[0].value) || 0;
    const testingFailures = parseInt(row.querySelectorAll('.numeric-field')[1].value) || 0;
    const codeReviewFailures = parseInt(row.querySelectorAll('.numeric-field')[2].value) || 0;
    const issuesFound = parseInt(row.querySelectorAll('.numeric-field')[3].value) || 0;
    
    const total = issuesFound - overdueTickets - testingFailures - codeReviewFailures;
    
    const totalField = row.querySelector('.total-field');
    totalField.textContent = total;
}

// Function to calculate total from data object
function calculateTotal(sprint) {
    return sprint.issuesFound - sprint.overdueTickets - sprint.testingFailures - 
           sprint.codeReviewFailures;
}

// Function to populate table from Firestore (fallback to local data)
async function populateTable() {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = ''; // Clear existing rows

    let sprintData = [];
    let names = sprintNames;

    try {
        const db = window.firestoreDb;

        if (db) {
            const userDocRef = doc(db, 'scoreboard', currentUser);
            const userSnap = await getDoc(userDocRef);
            if (userSnap.exists()) {
                const data = userSnap.data();
                sprintData = Array.isArray(data.sprints) ? data.sprints : [];
                if (Array.isArray(data.sprintNames)) {
                    names = data.sprintNames;
                }
            }
        }
    } catch (err) {
        console.error('Failed to load from Firestore, falling back to local data:', err);
    }

    if (!sprintData.length && typeof userData !== 'undefined') {
        sprintData = userData[currentUser] || [];
    }

    sprintData.forEach((sprint, index) => {
        const row = document.createElement('tr');
        const total = calculateTotal(sprint);
        const sprintName = names[index] || `Sprint ${index + 1}`;
        
        row.innerHTML = `
            <td class="border border-gray-300 px-4 py-3 w-48">
                <input type="text" class="editable w-full text-center" value="${sprintName}" data-type="string">
            </td>
            <td class="border border-gray-300 px-3 py-3 w-32">
                <input type="number" class="editable w-full numeric-field text-center" value="${sprint.overdueTickets}" data-type="integer" min="0">
            </td>
            <td class="border border-gray-300 px-3 py-3 w-32">
                <input type="number" class="editable w-full numeric-field text-center" value="${sprint.testingFailures}" data-type="integer" min="0">
            </td>
            <td class="border border-gray-300 px-3 py-3 w-32">
                <input type="number" class="editable w-full numeric-field text-center" value="${sprint.codeReviewFailures}" data-type="integer" min="0">
            </td>
            <td class="border border-gray-300 px-3 py-3 w-32">
                <input type="number" class="editable w-full numeric-field text-center" value="${sprint.issuesFound}" data-type="integer" min="0">
            </td>
            <td class="border border-gray-300 px-2 py-3 bg-yellow-50 w-20 text-center">
                <span class="total-field font-semibold text-gray-800">${total}</span>
            </td>
            <td class="border border-gray-300 px-4 py-3 min-w-96">
                <input type="text" class="editable w-full text-center" value="${sprint.comments}" data-type="string">
            </td>
        `;
        
        tableBody.appendChild(row);
        setupRowListeners(row);
    });
}

// Function to switch user context
function switchUser(user) {
    currentUser = user;
    
    // Update active tab styling
    document.querySelectorAll('.user-tab').forEach(tab => {
        tab.classList.remove('border-blue-500', 'text-blue-600');
        tab.classList.add('border-transparent', 'text-gray-500');
    });
    
    const activeTab = document.querySelector(`[data-user="${user}"]`);
    activeTab.classList.remove('border-transparent', 'text-gray-500');
    activeTab.classList.add('border-blue-500', 'text-blue-600');
    
    // Update the header
    document.getElementById('currentUser').textContent = user.charAt(0).toUpperCase() + user.slice(1);
    
    // Repopulate table with new user's data
    populateTable();
}

// Function to setup event listeners for a row
function setupRowListeners(row) {
    // Add listeners for numeric fields to update total
    const numericFields = row.querySelectorAll('.numeric-field');
    numericFields.forEach(field => {
        field.addEventListener('input', () => {
            updateRowTotal(row);
        });
    });
}

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Populate table from data object
    populateTable();

    // Add listeners for user tab switches
    document.querySelectorAll('.user-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const user = this.getAttribute('data-user');
            switchUser(user);
        });
    });

    // Add listener for importing local data to Firestore
    const importBtn = document.getElementById('importBtn');
    if (importBtn) {
        importBtn.addEventListener('click', async function() {
            await importLocalDataToFirestore();
        });
    }

    // Add listener for Enter key to move to next cell
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.classList.contains('editable')) {
            e.preventDefault();
            const inputs = Array.from(document.querySelectorAll('.editable'));
            const currentIndex = inputs.indexOf(e.target);
            const nextIndex = (currentIndex + 1) % inputs.length;
            inputs[nextIndex].focus();
        }
    });

    // Add listener for Tab key navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab' && e.target.classList.contains('editable')) {
            // Let default tab behavior work, but ensure totals are updated
            setTimeout(() => {
                const row = e.target.closest('tr');
                if (row && e.target.classList.contains('numeric-field')) {
                    updateRowTotal(row);
                }
            }, 0);
        }
    });
}); 

// Import local `sprintNames` and `userData` into Firestore
async function importLocalDataToFirestore() {
    console.log('Is something happening here?');

    const db = window.firestoreDb;
    if (!db) {
        alert('Firebase is not initialized. Please configure firebase.js');
        return;
    }

    if (typeof sprintNames === 'undefined' || typeof userData === 'undefined') {
        alert('Local data (sprintNames/userData) not found.');
        return;
    }

    try {
        const batch = writeBatch(db);

        const users = Object.keys(userData);
        users.forEach(user => {
            const userRef = doc(db, 'scoreboard', user);
            batch.set(userRef, {
                sprintNames: sprintNames,
                sprints: userData[user]
            }, { merge: true });
        });

        await batch.commit();
        alert('Import successful.');
        await populateTable();
    } catch (err) {
        console.error('Import failed:', err);
        alert('Import failed. Check console for details.');
    }
}