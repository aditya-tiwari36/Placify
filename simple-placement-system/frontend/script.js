const API_BASE_URL = window.PLACIFY_API_BASE_URL
    || (window.location.protocol === 'file:'
        ? 'http://localhost:5000/api'
        : `${window.location.origin}/api`);

// --- Auth Utilities ---
const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));
const setToken = (token) => localStorage.setItem('token', token);
const getUser = () => JSON.parse(localStorage.getItem('user'));
const getToken = () => localStorage.getItem('token');
const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = 'login.html';
};

const nativeFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
    const token = getToken();
    const headers = new Headers(init.headers || {});

    if (token && typeof input === 'string' && input.startsWith(API_BASE_URL)) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return nativeFetch(input, { ...init, headers });
};

// --- Formatting Helpers ---
const formatRupee = (amt) => {
    if (!amt) return 'Negotiable';
    const num = Number(amt);
    if (isNaN(num)) return amt;
    return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(num)}`;
};
const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-GB');

// --- Global Alert Function ---
let allCampusSkills = [];
let allCompanies = [];
let activeStudentFilter = 'all';

const refreshStudentSkillsUI = async (studentId) => {
    const skillsDiv = document.getElementById('profileSkills');
    if (!skillsDiv || !studentId) return;

    try {
        const res = await fetch(`${API_BASE_URL}/students/${studentId}`);
        const data = await res.json();
        if (!data.success) return;

        const skills = data.data.skills || [];
        if (skills.length === 0) {
            skillsDiv.innerHTML = '<span class="text-xs text-gray-400 italic">No skills added yet.</span>';
            return;
        }

        skillsDiv.innerHTML = skills.map(s =>
            `<span class="bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-sm">
                ${s.skill.Skill_Name} (${s.Proficiency})
                <button onclick="removeAssignedSkill('student', ${studentId}, ${s.Skill_ID})" class="text-red-400 hover:text-red-600 transition-colors ml-0.5">×</button>
            </span>`
        ).join('');
    } catch (err) {
        console.error('Failed to refresh student skills', err);
    }
};

const loadAllCampusSkills = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/skills`);
        const data = await res.json();
        if(data.success) {
            allCampusSkills = data.data;
            const select = document.getElementById('modalSkillSelect');
            if(select) {
                select.innerHTML = allCampusSkills.map(s => `<option value="${s.Skill_ID}">${s.Skill_Name}</option>`).join('');
            }
        }
    } catch(err) { console.error('Failed to load campus skills', err); }
};

const openAssignModal = (type, targetId) => {
    document.getElementById('assignTargetType').value = type;
    document.getElementById('assignTargetId').value = targetId;
    document.getElementById('assignSkillTitle').textContent = type === 'student' ? 'Assign Skill to Student' : 'Add Required Skill';
    
    if (type === 'student') {
        document.getElementById('modalProficiencyDiv').classList.remove('hidden');
        document.getElementById('modalWeightageDiv').classList.add('hidden');
    } else {
        document.getElementById('modalProficiencyDiv').classList.add('hidden');
        document.getElementById('modalWeightageDiv').classList.remove('hidden');
    }
    document.getElementById('assignSkillModal').classList.remove('hidden');
    document.getElementById('assignSkillModal').classList.add('flex');
};

const closeAssignModal = () => {
    document.getElementById('assignSkillModal').classList.add('hidden');
    document.getElementById('assignSkillModal').classList.remove('flex');
};

const submitAssignSkill = async () => {
    const type = document.getElementById('assignTargetType').value;
    const targetId = document.getElementById('assignTargetId').value;
    const Skill_ID = document.getElementById('modalSkillSelect').value;
    
    let payload = { Skill_ID };
    let url = '';
    
    if (type === 'student') {
        payload.Proficiency = document.getElementById('modalProficiency').value;
        url = `${API_BASE_URL}/students/${targetId}/skills`;
    } else {
        payload.Weightage = document.getElementById('modalWeightage').value;
        url = `${API_BASE_URL}/opportunities/${targetId}/skills`;
    }

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if(data.success) {
            showAlert('Skill assigned successfully!');
            closeAssignModal();
            if(type === 'student') {
                if (document.getElementById('studentsTableBody')) loadStudentsTable();
                else refreshStudentSkillsUI(getUser()?.Student_ID);
            } else {
                loadOpportunitiesTable();
            }
        } else {
            showAlert(data.message || 'Error assigning skill', 'error');
        }
    } catch(err) {
        showAlert('Network Error', 'error');
    }
};

const removeAssignedSkill = async (type, targetId, skillId) => {
    if(!confirm('Remove this skill?')) return;
    const url = type === 'student' 
        ? `${API_BASE_URL}/students/${targetId}/skills/${skillId}`
        : `${API_BASE_URL}/opportunities/${targetId}/skills/${skillId}`;

    try {
        const res = await fetch(url, { method: 'DELETE' });
        const data = await res.json();
        if(data.success) {
            showAlert('Skill removed');
            if(type === 'student') {
                if (document.getElementById('studentsTableBody')) loadStudentsTable();
                else refreshStudentSkillsUI(getUser()?.Student_ID);
            } else {
                loadOpportunitiesTable();
            }
        } else {
            showAlert(data.message || 'Error removing skill', 'error');
        }
    } catch(err) { showAlert('Network error', 'error'); }
};

// --- Global Alert Function ---
const showAlert = (message, type = 'success') => {
    const el = document.getElementById('alertBox');
    if (!el) return;
    el.className = `mb-6 p-4 rounded-xl border flex items-center gap-3 shadow-sm transition-all duration-300 transform opacity-100 translate-y-0 ${type === 'success' ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'}`;
    el.innerHTML = `
        <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            ${type === 'success' ? '<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>' : '<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>'}
        </svg>
        <p class="font-medium text-sm">${message}</p>
    `;
    el.classList.remove('hidden');
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.classList.add('hidden'), 300); }, 3000);
};

// --- View State Logic (Admin Tabs) ---
const switchTab = (tabName) => {
    const tabs = ['overview', 'opportunities', 'students', 'applications', 'placed', 'skills'];
    tabs.forEach(t => {
        const sec = document.getElementById(`section-${t}`);
        if(sec) sec.classList.add('hidden');
        const btn = document.getElementById(`tab-${t}`);
        if(btn) {
            btn.className = 'pb-3 text-gray-500 hover:text-gray-700 font-medium transition-colors border-b-2 border-transparent';
        }
    });

    const activeSec = document.getElementById(`section-${tabName}`);
    if(activeSec) activeSec.classList.remove('hidden');
    const activeBtn = document.getElementById(`tab-${tabName}`);
    if(activeBtn) {
        activeBtn.className = 'pb-3 text-brand-600 border-b-2 border-brand-600 font-medium transition-colors';
    }
};

// --- Auth Login Handler ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const role = document.getElementById('role').value;
        const loginBtn = document.getElementById('loginBtn');
        const loginLoader = document.getElementById('loginLoader');
        const loginError = document.getElementById('loginError');

        loginBtn.disabled = true;
        loginLoader.classList.remove('hidden');
        loginError.classList.add('hidden');

        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, role })
            });
            const data = await res.json();
            if (data.success) {
                setUser(data.user);
                setToken(data.token);
                window.location.href = data.user.role === 'Admin' ? 'admin-dashboard.html' : 'student-dashboard.html';
            } else {
                loginError.textContent = data.message || 'Login failed';
                loginError.classList.remove('hidden');
            }
        } catch (error) {
            loginError.textContent = 'Network error. Make sure backend is running.';
            loginError.classList.remove('hidden');
        } finally {
            loginBtn.disabled = false;
            loginLoader.classList.add('hidden');
        }
    });
}

// --- ADMIN API FETCHERS ---

const loadAdminStats = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/analytics/dashboard`);
        const data = await res.json();
        if (data.success) {
            const stats = data.data;
            document.getElementById('statStudents').textContent = stats.totalStudents;
            document.getElementById('statOpps').textContent = stats.totalOpportunities;
            document.getElementById('statApps').textContent = stats.totalApplications;
            document.getElementById('statPlaced').textContent = stats.placedStudents;

            const ctx = document.getElementById('industryChart')?.getContext('2d');
            if(ctx && window.Chart) {
                new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: stats.chartData.labels,
                        datasets: [{
                            data: stats.chartData.data,
                            backgroundColor: ['#16a34a', '#3b82f6', '#eab308', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'],
                            borderWidth: 0,
                            hoverOffset: 4
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } }, cutout: '70%' }
                });
            }
        }
    } catch (err) { console.error("Failed to load stats", err); }
};

const loadCompanies = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/companies`);
        const data = await res.json();
        if (data.success) {
            allCompanies = data.data;
            const select = document.getElementById('oppCompany');
            if(!select) return;
            select.innerHTML = '<option value="">Select Company...</option>' + 
                data.data.map(c => `<option value="${c.Company_ID}">${c.Company_Name}</option>`).join('');
        }
    } catch(e) { console.error(e); }
};

const loadDepartments = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/departments`);
        const data = await res.json();
        if (data.success) {
            const select = document.getElementById('studDept');
            if(!select) return;
            select.innerHTML = '<option value="">Select Department...</option>' + 
                data.data.map(d => `<option value="${d.Department_ID}">${d.Department_Name}</option>`).join('');
        }
    } catch(e) { console.error(e); }
};

const loadOpportunitiesTable = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/opportunities`);
        const data = await res.json();
        const tbody = document.getElementById('oppsTableBody');
        if (!tbody) return;
        
        if (data.success && data.data.length > 0) {
            tbody.innerHTML = data.data.map(o => `
                <tr class="hover:bg-gray-50 border-t border-gray-100">
                    <td class="px-6 py-4 font-medium text-gray-900 border-b border-gray-100">
                        ${o.Title} <div class="text-xs text-brand-600 font-normal mt-0.5">${o.company.Company_Name}</div>
                        <div class="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span class="text-gray-500">Min CGPA ${o.Minimum_CGPA} • Max Backlogs ${o.Max_Backlogs ?? 0}</span>
                            <span class="px-2 py-0.5 rounded-full font-semibold ${o.company.Is_Blacklisted ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}">
                                ${o.company.Is_Blacklisted ? 'Blacklisted Company' : 'Active Company'}
                            </span>
                            <button onclick="toggleCompanyBlacklist(${o.company.Company_ID}, ${!o.company.Is_Blacklisted})" class="text-xs ${o.company.Is_Blacklisted ? 'text-green-700' : 'text-red-700'} hover:underline font-semibold">
                                ${o.company.Is_Blacklisted ? 'Unblacklist' : 'Blacklist'} Company
                            </button>
                        </div>
                        <div class="mt-2 text-xs flex flex-wrap gap-1">
                            ${o.requiredSkills ? o.requiredSkills.map(s => `
                                <span class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded flex items-center gap-1">
                                    ${s.skill.Skill_Name} (${s.Weightage}%)
                                    <button onclick="removeAssignedSkill('opportunity', ${o.Opportunity_ID}, ${s.Skill_ID})" class="text-red-500 hover:text-red-700 ml-1">x</button>
                                </span>
                            `).join('') : ''}
                            <button onclick="openAssignModal('opportunity', ${o.Opportunity_ID})" class="bg-brand-50 text-brand-700 hover:bg-brand-100 px-2 py-0.5 rounded font-medium transition-colors">+ Add Skill</button>
                        </div>
                    </td>
                    <td class="px-6 py-4 border-b border-gray-100">${o.Type}</td>
                    <td class="px-6 py-4 border-b border-gray-100">${formatRupee(o.Salary)}</td>
                    <td class="px-6 py-4 border-b border-gray-100 text-xs">${formatDate(o.Deadline)}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-4 text-center">No opportunities found.</td></tr>`;
        }
    } catch (err) { console.error(err); }
};

const createOpportunity = async () => {
    const btn = document.getElementById('addOppBtn');
    btn.textContent = "Creating...";
    btn.disabled = true;

    const payload = {
        Company_ID: document.getElementById('oppCompany').value,
        Title: document.getElementById('oppTitle').value,
        Type: document.getElementById('oppType').value,
        No_of_Positions: document.getElementById('oppPos').value,
        Salary: document.getElementById('oppSal').value,
        Minimum_CGPA: document.getElementById('oppCgpa').value,
        Max_Backlogs: document.getElementById('oppBacklogs').value,
        Mode: document.getElementById('oppMode').value,
        Deadline: document.getElementById('oppDead').value
    };

    try {
        const res = await fetch(`${API_BASE_URL}/opportunities`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            showAlert('Opportunity added successfully!');
            document.getElementById('addOppForm').reset();
            loadOpportunitiesTable();
            loadAdminStats(); // Refresh stats
        } else {
            showAlert(data.message || 'Failed to create', 'error');
        }
    } catch (err) { showAlert('Network error', 'error'); }
    
    btn.textContent = "Add Opportunity";
    btn.disabled = false;
};

let editingStudentId = null;

const buildStudentQueryString = () => {
    const params = new URLSearchParams();
    const searchValue = document.getElementById('studentSearch')?.value?.trim();

    if (searchValue) params.set('search', searchValue);
    if (activeStudentFilter === 'placed') params.set('placed', 'true');
    if (activeStudentFilter === 'unplaced') params.set('placed', 'false');
    if (activeStudentFilter === 'blacklisted') params.set('blacklisted', 'true');
    if (activeStudentFilter === 'eligible') params.set('eligible', 'true');

    return params.toString();
};

const applyStudentFilter = (filterName) => {
    activeStudentFilter = filterName;
    loadStudentsTable();
};

const createStudent = async () => {
    const btn = document.getElementById('addStudentBtn');
    btn.textContent = editingStudentId ? "Updating..." : "Adding...";
    btn.disabled = true;

    const payload = {
        Name: document.getElementById('studName').value,
        Email: document.getElementById('studEmail').value,
        Roll_Number: document.getElementById('studRoll').value,
        Department_ID: document.getElementById('studDept').value,
        Year_of_Passing: document.getElementById('studYear').value,
        CGPA: document.getElementById('studCgpa').value,
        Backlogs_Count: document.getElementById('studBacklogs').value,
        Skills: document.getElementById('studSkills').value.split(',').map(skill => skill.trim()).filter(Boolean)
    };

    const url = editingStudentId ? `${API_BASE_URL}/students/${editingStudentId}` : `${API_BASE_URL}/students`;
    const method = editingStudentId ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            showAlert(editingStudentId ? 'Student updated!' : 'Student added successfully!');
            document.getElementById('addStudentForm').reset();
            editingStudentId = null;
            btn.textContent = "Add Student";
            loadStudentsTable();
            loadAdminStats(); // Refresh stats
        } else {
            showAlert(data.message || 'Failed to save student', 'error');
        }
    } catch (err) { showAlert('Network error', 'error'); }
    
    if(btn.textContent !== "Add Student") {
        btn.textContent = editingStudentId ? "Update Student" : "Add Student";
    }
    btn.disabled = false;
};

const editStudentPrefill = (id, name, email, roll, deptId, year, cgpa, backlogs, skills) => {
    document.getElementById('studName').value = name;
    document.getElementById('studEmail').value = email;
    document.getElementById('studRoll').value = roll;
    document.getElementById('studDept').value = deptId;
    document.getElementById('studYear').value = year;
    document.getElementById('studCgpa').value = cgpa;
    document.getElementById('studBacklogs').value = backlogs ?? 0;
    document.getElementById('studSkills').value = Array.isArray(skills) ? skills.join(', ') : '';
    editingStudentId = id;
    document.getElementById('addStudentBtn').textContent = "Update Student";
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to form
};

const removeStudent = async (id) => {
    if(!confirm("Are you sure you want to completely remove this student? This action cannot be undone.")) return;
    try {
        const res = await fetch(`${API_BASE_URL}/students/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if(data.success) {
            showAlert("Student deleted");
            loadStudentsTable();
            loadAdminStats();
        } else {
            showAlert("Failed to delete", "error");
        }
    } catch(e) { showAlert("Network error", "error"); }
};

const loadStudentsTable = async () => {
    try {
        const query = buildStudentQueryString();
        const res = await fetch(`${API_BASE_URL}/students${query ? `?${query}` : ''}`);
        const data = await res.json();
        const tbody = document.getElementById('studentsTableBody');
        if (!tbody) return;

        if (data.success && data.data.length > 0) {
            tbody.innerHTML = data.data.map(s => `
                <tr class="hover:bg-gray-50 border-t border-gray-100">
                    <td class="px-6 py-4">
                        <div class="font-medium text-gray-900">${s.Name}</div>
                        <div class="text-xs text-gray-500">${s.Roll_Number} | ${s.department.Department_Name}</div>
                        <div class="mt-1 flex flex-wrap gap-2 text-xs">
                            ${s.Is_Placed ? `<span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">Placed${s.placedCompanyName ? ` • ${s.placedCompanyName}` : ''}</span>` : '<span class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">Unplaced</span>'}
                            ${s.Is_Blacklisted ? '<span class="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">Blacklisted</span>' : ''}
                        </div>
                        <div class="mt-2 text-xs flex flex-wrap gap-1">
                            ${s.skills ? s.skills.map(skillMap => `
                                <span class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded flex items-center gap-1">
                                    ${skillMap.skill.Skill_Name} (${skillMap.Proficiency})
                                    <button onclick="removeAssignedSkill('student', ${s.Student_ID}, ${skillMap.Skill_ID})" class="text-red-500 hover:text-red-700 ml-1">x</button>
                                </span>
                            `).join('') : ''}
                            <button onclick="openAssignModal('student', ${s.Student_ID})" class="bg-brand-50 text-brand-700 hover:bg-brand-100 px-2 py-0.5 rounded font-medium transition-colors">+ Add Skill</button>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-center font-medium border-b border-gray-100">${s.CGPA}</td>
                    <td class="px-6 py-4 text-center border-b border-gray-100">${s.Backlogs_Count}</td>
                    <td class="px-6 py-4 text-center border-b border-gray-100">
                        <div class="flex flex-col gap-2 items-center">
                            <button onclick="toggleStudentEligibility(${s.Student_ID}, ${!s.Is_Eligible})" class="w-full px-3 py-1 rounded text-xs font-semibold ${s.Is_Eligible ? 'bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-700' : 'bg-red-100 text-red-700 hover:bg-green-100 hover:text-green-700'} transition-colors" title="Toggle Eligible Status">
                                ${s.Is_Eligible ? 'Eligible' : 'Blocked'}
                            </button>
                            <button onclick="toggleStudentBlacklist(${s.Student_ID}, ${!s.Is_Blacklisted})" class="w-full px-3 py-1 rounded text-xs font-semibold ${s.Is_Blacklisted ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-50 text-red-600 hover:bg-red-100'} transition-colors">
                                ${s.Is_Blacklisted ? 'Remove Blacklist' : 'Blacklist'}
                            </button>
                            <div class="flex gap-2 w-full">
                                <button onclick='editStudentPrefill(${s.Student_ID}, ${JSON.stringify(s.Name)}, ${JSON.stringify(s.Email)}, ${JSON.stringify(s.Roll_Number)}, ${s.Department_ID}, ${s.Year_of_Passing}, ${s.CGPA}, ${s.Backlogs_Count}, ${JSON.stringify(s.Skills || [])})' class="flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 py-1 rounded text-xs font-semibold transition-colors">Edit</button>
                                <button onclick="removeStudent(${s.Student_ID})" class="flex-1 bg-red-50 text-red-600 hover:bg-red-100 py-1 rounded text-xs font-semibold transition-colors">Delete</button>
                            </div>
                        </div>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">No students found for the selected filters.</td></tr>`;
        }
    } catch (err) { console.error(err); }
};

const toggleStudentEligibility = async (id, makeEligible) => {
    try {
        const res = await fetch(`${API_BASE_URL}/students/${id}/eligible`, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ Is_Eligible: makeEligible })
        });
        const data = await res.json();
        if(data.success) {
            showAlert(`Student marked as ${makeEligible ? 'Eligible' : 'Blocked'}`);
            loadStudentsTable();
        } else {
            showAlert("Failed to update status", 'error');
        }
    } catch (e) { showAlert("Network error", 'error'); }
};

const toggleStudentBlacklist = async (id, shouldBlacklist) => {
    try {
        const res = await fetch(`${API_BASE_URL}/students/${id}/blacklist`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ Is_Blacklisted: shouldBlacklist })
        });
        const data = await res.json();
        if(data.success) {
            showAlert(`Student ${shouldBlacklist ? 'blacklisted' : 'removed from blacklist'}`);
            loadStudentsTable();
            loadAdminStats();
        } else {
            showAlert(data.message || 'Failed to update blacklist', 'error');
        }
    } catch (e) { showAlert("Network error", 'error'); }
};

const toggleCompanyBlacklist = async (id, shouldBlacklist) => {
    try {
        const res = await fetch(`${API_BASE_URL}/companies/${id}/blacklist`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ Is_Blacklisted: shouldBlacklist })
        });
        const data = await res.json();
        if(data.success) {
            showAlert(`Company ${shouldBlacklist ? 'blacklisted' : 'removed from blacklist'}`);
            loadOpportunitiesTable();
            loadAdminStats();
        } else {
            showAlert(data.message || 'Failed to update company', 'error');
        }
    } catch (e) { showAlert("Network error", 'error'); }
};

const loadApplicationsTable = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/applications/all`);
        const data = await res.json();
        const tbody = document.getElementById('appsTableBody');
        if (!tbody) return;

        if (data.success && data.data.length > 0) {
            tbody.innerHTML = data.data.map(a => {
                const sColor = a.Status === 'Applied' ? 'text-blue-600' : a.Status === 'Selected' ? 'text-brand-600' : a.Status === 'Rejected' ? 'text-red-600' : 'text-amber-600';
                return `
                <tr class="hover:bg-gray-50 border-t border-gray-100">
                    <td class="px-6 py-3">
                        <div class="font-medium text-gray-900">${a.student.Name}</div>
                        <div class="text-xs text-gray-500">${a.student.Roll_Number}</div>
                    </td>
                    <td class="px-6 py-3">
                        <div class="font-medium text-gray-900">${a.opportunity.Title}</div>
                        <div class="text-xs text-brand-600 font-medium">${a.opportunity.company.Company_Name}</div>
                        <div class="text-xs font-bold mt-1 ${a.matchScore >= 70 ? 'text-green-600' : a.matchScore >= 40 ? 'text-yellow-600' : 'text-red-600'}">Match Score: ${a.matchScore}%</div>
                    </td>
                    <td class="px-6 py-3 text-xs">${formatDate(a.Application_Date)}</td>
                    <td class="px-6 py-3">
                        <div class="flex flex-col gap-2">
                            <select onchange="updateApplicationStatus(${a.Application_ID}, this.value)" class="bg-gray-50 border border-gray-200 text-xs rounded outline-none px-2 py-1 ${sColor} font-semibold">
                                <option value="Applied" ${a.Status === 'Applied' ? 'selected' : ''}>Applied</option>
                                <option value="Shortlisted" ${a.Status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
                                <option value="Selected" ${a.Status === 'Selected' ? 'selected' : ''}>Selected</option>
                                <option value="Rejected" ${a.Status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                            </select>
                            ${a.matchScore >= 70 && a.Status !== 'Selected' ? `<button onclick="updateApplicationStatus(${a.Application_ID}, 'Selected')" class="bg-brand-600 text-white px-2 py-1 rounded text-xs font-medium hover:bg-brand-700 transition">Move to Placed</button>` : ''}
                        </div>
                    </td>
                </tr>
            `}).join('');
        }
    } catch (err) { console.error(err); }
};

const loadPlacedTable = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/students?placed=true&limit=100`);
        const data = await res.json();
        const tbody = document.getElementById('placedTableBody');
        if (!tbody) return;

        if (data.success) {
            if (data.data.length > 0) {
                tbody.innerHTML = data.data.map(s => `
                    <tr class="hover:bg-gray-50 border-t border-gray-100">
                        <td class="px-6 py-3">
                            <div class="font-medium text-gray-900">${s.Name}</div>
                            <div class="text-xs text-gray-500">${s.Roll_Number} | ${s.department.Department_Name}</div>
                        </td>
                        <td class="px-6 py-3">
                            <div class="font-medium text-gray-900">${s.placedCompanyName || 'Placed Company'}</div>
                            <div class="text-xs text-brand-600 font-medium">${s.Email}</div>
                        </td>
                        <td class="px-6 py-3 text-xs font-medium text-green-600">Placed</td>
                    </tr>
                `).join('');
            } else {
                tbody.innerHTML = `<tr><td colspan="3" class="px-6 py-4 text-center text-gray-500">No placed students yet.</td></tr>`;
            }
        }
    } catch (err) { console.error(err); }
};

const updateApplicationStatus = async (id, newStatus) => {
    try {
        const res = await fetch(`${API_BASE_URL}/applications/${id}/status`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ Status: newStatus })
        });
        const data = await res.json();
        if(data.success) {
            showAlert("Application status updated!", "success");
            loadApplicationsTable();
            loadPlacedTable();
            loadAdminStats(); // Update counters
        } else {
            showAlert("Failed update", "error");
        }
    } catch(e) { showAlert("Network error", "error"); }
};

// --- Excel Export Helpers ---
const downloadCSV = (csvStr, filename) => {
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

const jsonToCSV = (arr) => {
    if(!arr || !arr.length) return '';
    const keys = Object.keys(arr[0]);
    const csvContent = [
        keys.join(','),
        ...arr.map(item => keys.map(k => {
            let val = item[k] === null || item[k] === undefined ? '' : item[k];
            val = String(val).replace(/"/g, '""');
            if (val.search(/("|,|\n)/g) >= 0) val = `"${val}"`;
            return val;
        }).join(','))
    ].join('\n');
    return csvContent;
};

const exportStudentsExcel = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/students`);
        const data = await res.json();
        if(data.success && data.data.length > 0) {
            const formatted = data.data.map(s => ({
                'Roll Number': s.Roll_Number,
                'Name': s.Name,
                'Email': s.Email,
                'Department': s.department.Department_Name,
                'CGPA': s.CGPA,
                'Backlogs': s.Backlogs_Count,
                'Graduation Year': s.Year_of_Passing,
                'Eligibility': s.Is_Eligible ? 'Eligible' : 'Blocked',
                'Placement Status': s.Is_Placed ? `Placed${s.placedCompanyName ? ` - ${s.placedCompanyName}` : ''}` : 'Unplaced',
                'Blacklist Status': s.Is_Blacklisted ? 'Blacklisted' : 'Clear'
            }));
            downloadCSV(jsonToCSV(formatted), 'Placify_Students_Report.csv');
            showAlert('Exported successfully!');
        } else {
            showAlert('No data to export', 'error');
        }
    } catch(err) { showAlert('Export failed', 'error'); }
};

const exportApplicationsExcel = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/applications/all`);
        const data = await res.json();
        if(data.success && data.data.length > 0) {
            const formatted = data.data.map(a => ({
                'Date': formatDate(a.Application_Date),
                'Student Name': a.student.Name,
                'Roll Number': a.student.Roll_Number,
                'Company': a.opportunity.company.Company_Name,
                'Role': a.opportunity.Title,
                'Status': a.Status
            }));
            downloadCSV(jsonToCSV(formatted), 'Placify_Applications_Report.csv');
            showAlert('Exported successfully!');
        } else {
            showAlert('No data to export', 'error');
        }
    } catch(err) { showAlert('Export failed', 'error'); }
};

const exportPlacedExcel = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/students?placed=true&limit=100`);
        const data = await res.json();
        if(data.success) {
            if(data.data.length > 0) {
                const formatted = data.data.map(s => ({
                    'Student Name': s.Name,
                    'Roll Number': s.Roll_Number,
                    'Department': s.department.Department_Name,
                    'Company': s.placedCompanyName || 'N/A',
                    'Email': s.Email
                }));
                downloadCSV(jsonToCSV(formatted), 'Placify_Placed_Students_Report.csv');
                showAlert('Exported successfully!');
            } else {
                showAlert('No data to export', 'error');
            }
        }
    } catch(err) { showAlert('Export failed', 'error'); }
};

const exportOverviewExcel = async () => {
    const stats = {
        'Total Students': document.getElementById('statStudents').textContent,
        'Open Opportunities': document.getElementById('statOpps').textContent,
        'Total Applications': document.getElementById('statApps').textContent,
        'Placed Students': document.getElementById('statPlaced').textContent,
    };
    downloadCSV(jsonToCSV([stats]), 'Placify_Dashboard_Stats.csv');
    showAlert('Exported successfully!');
};

// --- Skill Management API ---
const loadSkillsTable = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/skills`);
        const data = await res.json();
        const tbody = document.getElementById('skillsTableBody');
        if (!tbody) return;

        if (data.success && data.data.length > 0) {
            tbody.innerHTML = data.data.map(s => `
                <tr class="hover:bg-gray-50 border-t border-gray-100">
                    <td class="px-6 py-4 font-medium text-gray-900">${s.Skill_Name}</td>
                    <td class="px-6 py-4 text-center">${s.Usage_Count || 0}</td>
                    <td class="px-6 py-4 text-right">
                        <button onclick="deleteSkill(${s.Skill_ID})" class="text-xs text-red-600 hover:text-red-800 font-semibold px-3 py-1 bg-red-50 hover:bg-red-100 rounded transition-colors">Delete</button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = `<tr><td colspan="3" class="px-6 py-4 text-center text-gray-500">No skills added yet.</td></tr>`;
        }
    } catch (err) { console.error(err); }
};

const createSkill = async () => {
    const btn = document.getElementById('addSkillBtn');
    btn.textContent = "Adding...";
    btn.disabled = true;

    const Skill_Name = document.getElementById('skillName').value;

    try {
        const res = await fetch(`${API_BASE_URL}/skills`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ Skill_Name })
        });
        const data = await res.json();
        if (data.success) {
            showAlert('Skill added successfully!');
            document.getElementById('addSkillForm').reset();
            loadSkillsTable();
            loadAllCampusSkills(); // Update the modal select with new skill
        } else {
            showAlert(data.message || 'Failed to add. Maybe it already exists?', 'error');
        }
    } catch (err) { showAlert('Network error', 'error'); }
    
    btn.textContent = "Add Skill";
    btn.disabled = false;
};

const deleteSkill = async (id) => {
    if(!confirm("Are you sure you want to delete this skill?")) return;
    try {
        const res = await fetch(`${API_BASE_URL}/skills/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if(data.success) {
            showAlert("Skill deleted");
            loadSkillsTable();
        } else {
            showAlert("Failed to delete", "error");
        }
    } catch(e) { showAlert("Network error", "error"); }
};
