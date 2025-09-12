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

// Function to populate table from local data
async function populateTable() {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = ''; // Clear existing rows

    let sprintData = [];
    const names = Array.isArray(sprintNames) ? sprintNames : [];

    if (typeof userData !== 'undefined') {
        sprintData = Array.isArray(userData[currentUser]) ? userData[currentUser] : [];
    }

    const totalRows = names.length > 0 ? names.length : sprintData.length;

    for (let index = 0; index < totalRows; index++) {
        const sprint = sprintData[index] || {
            overdueTickets: 0,
            testingFailures: 0,
            codeReviewFailures: 0,
            issuesFound: 0,
            comments: ""
        };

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
    }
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