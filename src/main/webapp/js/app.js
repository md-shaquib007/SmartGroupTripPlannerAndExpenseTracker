const INITIAL_DEMO_STATE = {
    trips: [
        {
            id: 101,
            name: 'Goa Coastal Getaway & Trek',
            destination: 'Goa, India',
            startDate: '2026-12-10',
            endDate: '2026-12-15',
            budget: 60000,
            inviteCode: 'GOA2026',
            status: 'ACTIVE',
            memberCount: 4,
            totalSpent: 38450
        }
    ],
    expenses: [
        { id: 1, tripId: 101, title: 'Beachside Villa Booking (4 nights)', amount: 18000, category: 'HOTEL', paidBy: 1, paidByName: 'Alex Rivera', expenseDate: '2026-12-10' },
        { id: 2, tripId: 101, title: 'Flight Tickets & Airport Taxi', amount: 11500, category: 'FUEL', paidBy: 2, paidByName: 'Sarah Chen', expenseDate: '2026-12-10' },
        { id: 3, tripId: 101, title: 'Seafood Dinner at Fisherman Wharf', amount: 5750, category: 'FOOD', paidBy: 1, paidByName: 'Alex Rivera', expenseDate: '2026-12-11' },
        { id: 4, tripId: 101, title: 'Scuba Diving & Watersports Pass', amount: 3200, category: 'TICKETS', paidBy: 3, paidByName: 'Rohit Sharma', expenseDate: '2026-12-12' }
    ],
    members: [
        { userId: 1, userName: 'Alex Rivera', role: 'LEADER', userEmail: 'alex@tripsync.io' },
        { userId: 2, userName: 'Sarah Chen', role: 'MEMBER', userEmail: 'sarah@tripsync.io' },
        { userId: 3, userName: 'Rohit Sharma', role: 'MEMBER', userEmail: 'rohit@tripsync.io' },
        { userId: 4, userName: 'Elena Petrova', role: 'MEMBER', userEmail: 'elena@tripsync.io' }
    ],
    itinerary: [
        {
            id: 1, dayNumber: 1, title: 'Arrival & North Goa Sunset',
            items: [
                { id: 11, title: 'Check-in at Vagator Pool Villa', location: 'Vagator Beach' },
                { id: 12, title: 'Sunset at Chapora Fort', location: 'Chapora' }
            ]
        },
        {
            id: 2, dayNumber: 2, title: 'Water Sports & Seafood Trail',
            items: [
                { id: 21, title: 'Scuba & Kayaking Session', location: 'Grand Island' },
                { id: 22, title: 'Group Dinner', location: 'Fisherman Wharf, Calangute' }
            ]
        }
    ],
    checklist: [
        { id: 1, itemName: 'Sunscreen SPF 50+ & Sunglasses', category: 'Packing', myStatus: 'BRINGING' },
        { id: 2, itemName: 'Original Driving License', category: 'Documents', myStatus: 'BRINGING' },
        { id: 3, itemName: 'GoPro & Waterproof Pouch', category: 'Electronics', myStatus: 'BRINGING' },
        { id: 4, itemName: 'First Aid Kit & ORS', category: 'Medical', myStatus: 'NOT_BRINGING' }
    ],
    memories: [
        { id: 1, userName: 'Alex Rivera', memoryDate: '2026-12-10', caption: 'Golden hour at Vagator cliffs with the whole crew!', likeCount: 6, likedByCurrentUser: true },
        { id: 2, userName: 'Sarah Chen', memoryDate: '2026-12-11', caption: 'Grand Island scuba dive prep before jumping in!', likeCount: 4, likedByCurrentUser: false }
    ],
    emergency: {
        hotelDetails: 'Azure Tide Villa, House #14, Vagator Hill Road, North Goa',
        vehicleDetails: 'Toyota Innova Crysta (GA-07-T-4491)',
        driverContact: '+91 98220 11223 (Ramesh)',
        leaderContact: '+91 98765 43210 (Alex)',
        emergencyNumbers: 'Police: 112 | Ambulance: 108 | Coastal Helpline: 1093',
        liveLocationUrl: 'https://maps.google.com/?q=15.5988,73.7448',
        medicalInfo: 'Nearest Hospital: St. Anthony Hospital, Anjuna (4.2 km). Allergy alert: None.'
    },
    timeline: [
        { createdAt: '2026-12-10T09:15:00', description: 'Alex Rivera created trip "Goa Coastal Getaway & Trek"' },
        { createdAt: '2026-12-10T11:30:00', description: 'Sarah Chen, Rohit Sharma, and Elena Petrova joined via invite GOA2026' },
        { createdAt: '2026-12-10T14:20:00', description: 'Expense "Beachside Villa Booking (4 nights)" added (₹18,000)' }
    ]
};

const App = {
    user: null,
    currentTrip: null,
    currentTab: 'overview',
    isDemo: false,
    demoState: null,
    toastTimer: null,
    pollTimer: null,
    draftKey: 'tripsync_draft',

    demoUserKey: 'tripsync_demo_user',
    demoAccountsKey: 'tripsync_demo_accounts',
    demoResetEmailKey: 'tripsync_demo_reset_email',

    isOfflineError(err) {
        return !!(err && (err.isOffline || (err.message && /unreachable|Failed to fetch|NetworkError|404|405/i.test(err.message))));
    },

    getDemoAccounts() {
        const defaults = [
            { id: 1, name: 'Alex Rivera', email: 'alex@tripsync.io', password: 'Test@123', role: 'LEADER' },
            { id: 2, name: 'Sarah Chen', email: 'sarah@tripsync.io', password: 'Test@123', role: 'MEMBER' },
            { id: 3, name: 'Rohit Sharma', email: 'rohit@tripsync.io', password: 'Test@123', role: 'MEMBER' }
        ];
        try {
            const raw = localStorage.getItem(this.demoAccountsKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch { /* ignore */ }
        localStorage.setItem(this.demoAccountsKey, JSON.stringify(defaults));
        return defaults;
    },

    saveDemoAccounts(accounts) {
        localStorage.setItem(this.demoAccountsKey, JSON.stringify(accounts));
    },

    loadDemoState() {
        try {
            const saved = localStorage.getItem('tripsync_demo_state');
            if (saved) {
                this.demoState = JSON.parse(saved);
                if (!this.demoState.tripMembers) {
                    this.demoState.tripMembers = { 101: this.demoState.members || INITIAL_DEMO_STATE.members };
                }
                if (!this.demoState.emergencies) {
                    this.demoState.emergencies = { 101: this.demoState.emergency || INITIAL_DEMO_STATE.emergency };
                }
                return;
            }
        } catch { /* ignore */ }
        this.demoState = JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
        this.demoState.tripMembers = { 101: this.demoState.members };
        this.demoState.emergencies = { 101: this.demoState.emergency };
        this.saveDemoState();
    },

    saveDemoState() {
        if (this.demoState) {
            localStorage.setItem('tripsync_demo_state', JSON.stringify(this.demoState));
        }
    },

    quickDemoRole(email) {
        const acc = this.getDemoAccounts().find(a => a.email.toLowerCase() === email.toLowerCase());
        if (!acc) return;
        this.startInteractiveDemo({ id: acc.id, name: `${acc.name} (${acc.role})`, email: acc.email, role: acc.role }, true);
    },

    startInteractiveDemo(userOverride, openDashboardFirst = false) {
        this.loadDemoState();
        this.isDemo = true;
        this.user = userOverride || { id: 1, name: 'Alex Rivera (Demo)', email: 'alex@tripsync.io', role: 'LEADER' };
        localStorage.setItem(this.demoUserKey, JSON.stringify(this.user));
        if (openDashboardFirst) {
            this.showDashboard();
            this.toast(`Offline demo active as ${this.user.name}`, 'success');
            return;
        }
        this.currentTrip = this.demoState.trips[0];
        this.currentTab = 'overview';
        this.showView('tripDetail');
        this.renderTripDetail();
        this.toast('Interactive demo active! All tabs, forms, charts, UPI & CSV export work live.', 'success');
    },

    async init() {
        this.loadTheme();
        this.bindForms();
        try {
            this.user = await API.auth.me();
            this.isDemo = false;
            this.showDashboard();
            this.startNotificationPolling();
        } catch {
            try {
                const savedDemoUser = localStorage.getItem(this.demoUserKey);
                if (savedDemoUser) {
                    this.loadDemoState();
                    this.isDemo = true;
                    this.user = JSON.parse(savedDemoUser);
                    this.showDashboard();
                    return;
                }
            } catch { /* ignore */ }
            this.showView('landing');
        }
    },

    loadTheme() {
        const theme = localStorage.getItem('tripsync_theme') || 'light';
        document.documentElement.setAttribute('data-theme', theme);
    },

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('tripsync_theme', next);
    },

    showView(name) {
        document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
        const view = document.getElementById(name + 'View') || document.getElementById('landingView');
        view.classList.remove('hidden');
        this.updateNav();
    },

    updateNav() {
        const nav = document.getElementById('navActions');
        if (this.user) {
            nav.innerHTML = `
                <span class="text-muted">${esc(this.user.name)}</span>
                <button class="btn btn-outline btn-sm" onclick="App.toggleTheme()" title="Toggle Theme"><i class="bi bi-moon"></i></button>
                <button class="btn btn-outline btn-sm" onclick="App.showDashboard()"><i class="bi bi-grid"></i> Trips</button>
                <button class="btn btn-outline btn-sm" onclick="App.logout()">Logout</button>
            `;
        } else {
            nav.innerHTML = `
                <button class="btn btn-outline btn-sm" onclick="App.toggleTheme()" title="Toggle Theme"><i class="bi bi-moon"></i></button>
                <button class="btn btn-outline btn-sm" onclick="App.showView('login')">Sign In</button>
            `;
        }
    },

    bindForms() {
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const payload = Object.fromEntries(fd);
            try {
                this.user = await API.auth.login(payload);
                this.isDemo = false;
                this.toast('Welcome back!', 'success');
                this.showDashboard();
                this.startNotificationPolling();
            } catch (err) {
                const email = (payload.email || '').trim().toLowerCase();
                const accounts = this.getDemoAccounts();
                const acc = accounts.find(a => a.email.toLowerCase() === email);
                if (this.isOfflineError(err)) {
                    if (!acc || acc.password !== payload.password) {
                        this.toast('Invalid credentials. Demo accounts: alex@tripsync.io or sarah@tripsync.io / Test@123', 'error');
                        return;
                    }
                    this.startInteractiveDemo({ id: acc.id, name: `${acc.name} (${acc.role || 'MEMBER'})`, email: acc.email, role: acc.role || 'MEMBER' }, true);
                    return;
                }
                this.toast(err.message, 'error');
            }
        });

        document.getElementById('registerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const payload = Object.fromEntries(fd);
            try {
                this.user = await API.auth.register(payload);
                this.isDemo = false;
                this.toast('Account created!', 'success');
                this.showDashboard();
                this.startNotificationPolling();
            } catch (err) {
                if (this.isOfflineError(err)) {
                    const email = (payload.email || '').trim().toLowerCase();
                    const accounts = this.getDemoAccounts();
                    if (accounts.some(a => a.email.toLowerCase() === email)) {
                        this.toast('Email already registered in demo storage. Please sign in.', 'error');
                        return;
                    }
                    const newAcc = {
                        id: Date.now(),
                        name: (payload.name || 'Traveler').trim(),
                        email,
                        password: payload.password,
                        role: 'LEADER'
                    };
                    accounts.push(newAcc);
                    this.saveDemoAccounts(accounts);
                    this.startInteractiveDemo({ id: newAcc.id, name: `${newAcc.name} (LEADER)`, email: newAcc.email, role: 'LEADER' }, true);
                    return;
                }
                this.toast(err.message, 'error');
            }
        });

        document.getElementById('forgotForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = new FormData(e.target).get('email');
            try {
                const result = await API.auth.forgotPassword(email);
                const el = document.getElementById('resetTokenDisplay');
                el.classList.remove('hidden');
                if (result.resetToken) {
                    el.innerHTML = `<p>Reset token:</p><code>${esc(result.resetToken)}</code>`;
                } else {
                    el.innerHTML = `<p>${esc(result.message || 'Check your email for your password reset token.')}</p>`;
                }
                this.toast(result.message, 'success');
            } catch (err) {
                if (this.isOfflineError(err)) {
                    const demoTok = 'DEMO-RESET-2026';
                    localStorage.setItem(this.demoResetEmailKey, (email || '').trim().toLowerCase());
                    const el = document.getElementById('resetTokenDisplay');
                    el.classList.remove('hidden');
                    el.innerHTML = `<p>Demo Reset Token:</p><code>${demoTok}</code>`;
                    const tokInput = document.getElementById('resetTokenInput');
                    if (tokInput) tokInput.value = demoTok;
                    this.toast('Demo reset token generated.', 'success');
                    return;
                }
                this.toast(err.message, 'error');
            }
        });

        const resetForm = document.getElementById('resetForm');
        if (resetForm) {
            resetForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const fd = Object.fromEntries(new FormData(e.target));
                try {
                    await API.auth.resetPassword(fd.token, fd.password);
                    this.toast('Password updated! Please sign in.', 'success');
                    this.showView('login');
                } catch (err) {
                    if (this.isOfflineError(err) && fd.token === 'DEMO-RESET-2026') {
                        const targetEmail = localStorage.getItem(this.demoResetEmailKey);
                        if (targetEmail) {
                            const accounts = this.getDemoAccounts();
                            const acc = accounts.find(a => a.email.toLowerCase() === targetEmail);
                            if (acc) {
                                acc.password = fd.password;
                                this.saveDemoAccounts(accounts);
                            }
                        }
                        this.toast('Demo password reset updated! Please sign in.', 'success');
                        this.showView('login');
                        return;
                    }
                    this.toast(err.message, 'error');
                }
            });
        }
    },

    async logout() {
        if (!this.isDemo) {
            await API.auth.logout().catch(() => {});
        }
        localStorage.removeItem(this.demoUserKey);
        this.isDemo = false;
        this.user = null;
        this.currentTrip = null;
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
        this.showView('landing');
    },

    async showDashboard() {
        this.showView('dashboard');
        await this.loadTrips();
    },

    async loadTrips(query) {
        if (this.isDemo) {
            this.loadDemoState();
            const q = (query || '').toLowerCase().trim();
            const filtered = this.demoState.trips.filter(t =>
                !q || t.name.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q)
            );
            this.renderTrips(filtered);
            return;
        }
        try {
            const trips = await API.trips.list(query);
            this.renderTrips(trips);
        } catch (err) { this.toast(err.message, 'error'); }
    },

    searchTrips: debounce(function(q) { App.loadTrips(q); }, 300),

    renderTrips(trips) {
        const grid = document.getElementById('tripsGrid');
        if (!trips.length) {
            grid.innerHTML = `<div class="empty-state"><i class="bi bi-suitcase-lg"></i><p>No trips yet. Create one or join with an invite code!</p></div>`;
            return;
        }
        grid.innerHTML = trips.map(t => {
            const spent = Number(t.totalSpent || 0);
            const budget = Number(t.budget || 0);
            const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
            const barClass = pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : '';
            return `
                <div class="trip-card" onclick="App.openTrip(${t.id})">
                    <div style="display:flex;justify-content:space-between;align-items:start">
                        <div><h3>${esc(t.name)}</h3><p class="destination"><i class="bi bi-geo-alt"></i> ${esc(t.destination)}</p></div>
                        <span class="badge badge-${(t.status || 'planning').toLowerCase()}">${esc(t.status)}</span>
                    </div>
                    <div class="meta">
                        <span><i class="bi bi-calendar"></i> ${fmtDate(t.startDate)} – ${fmtDate(t.endDate)}</span>
                        <span><i class="bi bi-people"></i> ${t.memberCount || 0} members</span>
                    </div>
                    <div class="budget-bar"><div class="budget-fill ${barClass}" style="width:${pct}%"></div></div>
                    <div class="meta"><span>₹${spent} / ₹${budget}</span></div>
                </div>`;
        }).join('');
    },

    async openTrip(id) {
        if (this.isDemo) {
            this.loadDemoState();
            this.currentTrip = this.demoState.trips.find(t => t.id === id) || this.demoState.trips[0];
            this.currentTab = 'overview';
            this.renderTripDetail();
            this.showView('tripDetail');
            return;
        }
        try {
            this.currentTrip = await API.trips.get(id);
            this.currentTab = 'overview';
            this.renderTripDetail();
            this.showView('tripDetail');
        } catch (err) { this.toast(err.message, 'error'); }
    },

    renderTripDetail() {
        const t = this.currentTrip;
        document.getElementById('tripHeader').innerHTML = `
            <button class="btn btn-outline btn-sm" style="margin-bottom:1rem;color:#fff;border-color:rgba(255,255,255,.4)" onclick="App.showDashboard()">
                <i class="bi bi-arrow-left"></i> Back
            </button>
            <h2>${esc(t.name)}</h2>
            <p>${esc(t.destination)} · ${fmtDate(t.startDate)} – ${fmtDate(t.endDate)}</p>
            <div class="invite-code" onclick="App.copyInvite('${esc(t.inviteCode)}')" title="Click to copy">
                <i class="bi bi-link-45deg"></i> Invite: ${esc(t.inviteCode)}
            </div>`;

        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === this.currentTab);
        });
        this.loadTab();
    },

    switchTab(tab) {
        this.currentTab = tab;
        document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
        this.loadTab();
    },

    async loadTab() {
        const content = document.getElementById('tabContent');
        const id = this.currentTrip.id;

        try {
            switch (this.currentTab) {
                case 'overview': await this.renderOverview(content, id); break;
                case 'expenses': await this.renderExpenses(content, id); break;
                case 'itinerary': await this.renderItinerary(content, id); break;
                case 'checklist': await this.renderChecklist(content, id); break;
                case 'memories': await this.renderMemories(content, id); break;
                case 'safety': await this.renderSafety(content, id); break;
                case 'timeline': await this.renderTimeline(content, id); break;
            }
        } catch (err) { content.innerHTML = `<p class="empty-state">${esc(err.message)}</p>`; }
    },

    getDemoMembers(tripId) {
        this.loadDemoState();
        if (this.demoState.tripMembers && this.demoState.tripMembers[tripId]) {
            return this.demoState.tripMembers[tripId];
        }
        return this.demoState.members || [];
    },

    isTripLeaderDemo(tripId) {
        if (!this.user) return false;
        const members = this.getDemoMembers(tripId);
        const me = members.find(m => m.userEmail && this.user.email && m.userEmail.toLowerCase() === this.user.email.toLowerCase());
        return me ? me.role === 'LEADER' : this.user.role === 'LEADER';
    },

    promoteDemoMember(tripId, memberEmail) {
        if (!this.isTripLeaderDemo(tripId)) {
            this.toast('Only a Trip Leader can transfer leadership.', 'error');
            return;
        }
        const members = this.getDemoMembers(tripId);
        members.forEach(m => {
            m.role = m.userEmail.toLowerCase() === memberEmail.toLowerCase() ? 'LEADER' : 'MEMBER';
        });
        this.demoState.timeline.unshift({ createdAt: new Date().toISOString(), description: `${this.user.name} promoted ${memberEmail} to LEADER` });
        this.saveDemoState();
        this.loadTab();
        this.toast('Leadership transferred!', 'success');
    },

    removeDemoMember(tripId, memberEmail) {
        if (!this.isTripLeaderDemo(tripId)) {
            this.toast('Only a Trip Leader can remove members.', 'error');
            return;
        }
        const list = this.getDemoMembers(tripId);
        this.demoState.tripMembers[tripId] = list.filter(m => m.userEmail.toLowerCase() !== memberEmail.toLowerCase());
        const trip = this.demoState.trips.find(t => t.id === tripId);
        if (trip) trip.memberCount = this.demoState.tripMembers[tripId].length;
        this.demoState.timeline.unshift({ createdAt: new Date().toISOString(), description: `${memberEmail} removed from trip` });
        this.saveDemoState();
        this.loadTab();
        this.toast('Member removed', 'success');
    },

    computeDemoOverview(tripId) {
        this.loadDemoState();
        const expenses = this.demoState.expenses.filter(e => e.tripId === tripId);
        const members = this.getDemoMembers(tripId);
        const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
        const budget = Number(this.currentTrip.budget || 60000);
        const byCategory = {};
        expenses.forEach(e => {
            byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
        });

        const sharePerMember = members.length ? totalSpent / members.length : 0;
        const paidByMap = {};
        members.forEach(m => { paidByMap[m.userName] = 0; });
        expenses.forEach(e => {
            paidByMap[e.paidByName] = (paidByMap[e.paidByName] || 0) + Number(e.amount);
        });

        const creditors = [];
        const debtors = [];
        Object.entries(paidByMap).forEach(([name, paid]) => {
            const net = Math.round(paid - sharePerMember);
            if (net > 1) creditors.push({ name, amt: net });
            else if (net < -1) debtors.push({ name, amt: -net });
        });
        creditors.sort((a, b) => b.amt - a.amt);
        debtors.sort((a, b) => b.amt - a.amt);
        const settlements = [];
        let i = 0, j = 0;
        while (i < debtors.length && j < creditors.length) {
            const pay = Math.min(debtors[i].amt, creditors[j].amt);
            if (pay > 0) settlements.push({ fromUserName: debtors[i].name, toUserName: creditors[j].name, amount: pay });
            debtors[i].amt -= pay;
            creditors[j].amt -= pay;
            if (debtors[i].amt === 0) i++;
            if (creditors[j].amt === 0) j++;
        }

        return {
            analytics: {
                budget,
                totalSpent,
                remaining: budget - totalSpent,
                budgetWarning: budget > 0 && (totalSpent / budget) >= 0.8,
                byCategory
            },
            members,
            settlements
        };
    },

    async renderOverview(el, tripId) {
        let analytics, members, settlements;
        if (this.isDemo) {
            ({ analytics, members, settlements } = this.computeDemoOverview(tripId));
        } else {
            [analytics, members, settlements] = await Promise.all([
                API.analytics.get(tripId),
                API.trips.members(tripId),
                API.expenses.settlements(tripId)
            ]);
        }

        const warning = analytics.budgetWarning ? '<div class="stat-card" style="border-color:var(--warning)"><div class="label">⚠ Budget Alert</div><div class="value" style="color:var(--warning);font-size:1rem">80%+ spent</div></div>' : '';

        const catMap = analytics.byCategory || {};
        const catKeys = Object.keys(catMap);
        let chartHtml = '';
        if (catKeys.length > 0 && Number(analytics.totalSpent) > 0) {
            const colors = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];
            const total = Number(analytics.totalSpent);
            const C = 251.327;
            let cumulativeOffset = 0;
            const slices = catKeys.map((cat, idx) => {
                const val = Number(catMap[cat]) || 0;
                const pct = val / total;
                const dash = pct * C;
                const offset = -cumulativeOffset;
                cumulativeOffset += dash;
                const col = colors[idx % colors.length];
                return `<circle cx="50" cy="50" r="40" fill="transparent" stroke="${col}" stroke-width="16" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"><title>${esc(cat)}: ₹${val} (${Math.round(pct * 100)}%)</title></circle>`;
            }).join('');

            const legend = catKeys.map((cat, idx) => {
                const val = Number(catMap[cat]) || 0;
                const pct = Math.round((val / total) * 100);
                const col = colors[idx % colors.length];
                return `<div style="display:flex;align-items:center;gap:8px;font-size:0.85rem;margin-bottom:6px;">
                    <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${col};flex-shrink:0;"></span>
                    <span style="font-weight:500;">${esc(cat)}</span>
                    <span style="color:var(--text-muted);margin-left:auto;">₹${val} (${pct}%)</span>
                </div>`;
            }).join('');

            chartHtml = `
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:1.25rem;margin:1rem 0;">
                <h4 style="margin:0 0 1rem 0;font-size:1rem;display:flex;align-items:center;gap:6px;">
                    <i class="bi bi-pie-chart" style="color:var(--primary)"></i> Category Spending Breakdown
                </h4>
                <div style="display:flex;align-items:center;justify-content:space-around;flex-wrap:wrap;gap:20px;">
                    <div style="position:relative;width:130px;height:130px;">
                        <svg viewBox="0 0 100 100" style="width:130px;height:130px;transform:rotate(-90deg);border-radius:50%;">
                            ${slices}
                        </svg>
                        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;">
                            <small style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase;">Spent</small>
                            <strong style="font-size:0.9rem;">₹${analytics.totalSpent}</strong>
                        </div>
                    </div>
                    <div style="flex:1;min-width:200px;max-width:320px;">
                        ${legend}
                    </div>
                </div>
            </div>`;
        }

        el.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card"><div class="label">Budget</div><div class="value">₹${analytics.budget}</div></div>
                <div class="stat-card"><div class="label">Spent</div><div class="value">₹${analytics.totalSpent}</div></div>
                <div class="stat-card"><div class="label">Remaining</div><div class="value">₹${analytics.remaining}</div></div>
                ${warning}
            </div>
            ${chartHtml}
            <h3 style="margin-bottom:.75rem">Who Owes Whom</h3>
            ${settlements.length ? `<ul class="settlement-list">${settlements.map(s => `
                <li style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem;background:var(--surface);border:1px solid var(--border);border-radius:8px;margin-bottom:0.5rem;flex-wrap:wrap;gap:8px;">
                    <span><strong>${esc(s.fromUserName)}</strong> owes <strong>₹${s.amount}</strong> to <strong>${esc(s.toUserName)}</strong></span>
                    <button class="btn btn-outline btn-sm" onclick="App.showUpiPayment('${esc(s.toUserName)}', ${s.amount}, '${tripId}')" style="white-space:nowrap;">
                        <i class="bi bi-qr-code"></i> Pay via UPI
                    </button>
                </li>
            `).join('')}</ul>` : '<p class="empty-state">All settled up!</p>'}
            <h3 style="margin:1.5rem 0 .75rem">Members (${members.length})</h3>
            <div class="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Email</th>${this.isDemo ? '<th>Actions</th>' : ''}</tr></thead>
            <tbody>${members.map(m => `<tr>
                <td>${esc(m.userName)}</td>
                <td><span class="badge" style="padding:2px 8px;border-radius:999px;background:${m.role === 'LEADER' ? 'rgba(99,102,241,0.14)' : 'var(--surface)'};color:${m.role === 'LEADER' ? 'var(--primary)' : 'inherit'};">${esc(m.role)}</span></td>
                <td>${esc(m.userEmail)}</td>
                ${this.isDemo ? `<td>${(this.isTripLeaderDemo(tripId) && m.role !== 'LEADER') ? `<button class="btn btn-outline btn-sm" onclick="App.promoteDemoMember(${tripId}, '${esc(m.userEmail)}')">Make Leader</button> <button class="btn btn-outline btn-sm" style="color:#dc2626;" onclick="App.removeDemoMember(${tripId}, '${esc(m.userEmail)}')">Remove</button>` : '<span class="text-muted">—</span>'}</td>` : ''}
            </tr>`).join('')}</tbody></table></div>`;
    },

    async renderExpenses(el, tripId) {
        let expenses;
        if (this.isDemo) {
            this.loadDemoState();
            expenses = this.demoState.expenses.filter(e => e.tripId === tripId);
        } else {
            expenses = await API.expenses.list(tripId);
        }
        el.innerHTML = `
            <div class="page-header" style="flex-wrap:wrap;gap:10px;">
                <h3 style="margin:0;">Expenses</h3>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                    ${expenses.length ? `
                    <button class="btn btn-outline btn-sm" onclick="App.exportExpensesCsv(${tripId})">
                        <i class="bi bi-file-earmark-spreadsheet"></i> Export CSV
                    </button>` : ''}
                    <button class="btn btn-primary btn-sm" onclick="App.showExpenseModal()"><i class="bi bi-plus"></i> Add Expense</button>
                </div>
            </div>
            ${expenses.length ? `
            <div style="margin-bottom:0.75rem;">
                <input type="text" class="filter-input" placeholder="Search expenses by title, category, or payer..." oninput="App.filterExpenses(this.value)">
            </div>
            <div class="table-wrap"><table>
                <thead><tr><th>Title</th><th>Amount</th><th>Category</th><th>Paid By</th><th>Date</th></tr></thead>
                <tbody id="expensesTableBody">${expenses.map(e => `<tr>
                    <td>${esc(e.title)}</td><td><strong>₹${e.amount}</strong></td><td><span class="badge" style="background:var(--surface);border:1px solid var(--border);padding:2px 8px;border-radius:4px;">${esc(e.category)}</span></td>
                    <td>${esc(e.paidByName)}</td><td>${fmtDate(e.expenseDate)}</td>
                </tr>`).join('')}</tbody></table></div>` :
                '<div class="empty-state"><i class="bi bi-receipt"></i><p>No expenses yet</p></div>'}`;
    },

    exportExpensesCsv(tripId) {
        const getExpenses = this.isDemo
            ? Promise.resolve((this.demoState?.expenses || []).filter(e => e.tripId === tripId))
            : API.expenses.list(tripId);
        getExpenses.then(expenses => {
            if (!expenses || !expenses.length) {
                App.toast('No expenses to export', 'warning');
                return;
            }
            let csv = 'ID,Title,Amount (INR),Category,Paid By,Date\r\n';
            expenses.forEach(e => {
                const title = '"' + (e.title || '').replace(/"/g, '""') + '"';
                const cat = '"' + (e.category || '').replace(/"/g, '""') + '"';
                const paidBy = '"' + (e.paidByName || '').replace(/"/g, '""') + '"';
                csv += `${e.id},${title},${e.amount},${cat},${paidBy},${e.expenseDate || ''}\r\n`;
            });
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tripsync-expenses-${tripId}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            App.toast('Expenses exported to CSV successfully!', 'success');
        }).catch(err => App.toast('Export failed: ' + err.message, 'error'));
    },

    filterExpenses(query) {
        const q = (query || '').toLowerCase().trim();
        const rows = document.querySelectorAll('#expensesTableBody tr');
        rows.forEach(r => {
            const text = r.textContent.toLowerCase();
            r.style.display = text.includes(q) ? '' : 'none';
        });
    },

    async renderItinerary(el, tripId) {
        const days = this.isDemo
            ? (this.demoState?.itinerary || []).filter(d => (d.tripId || 101) === tripId)
            : await API.itinerary.list(tripId);
        el.innerHTML = `
            <div class="page-header"><h3>Itinerary</h3>
                <button class="btn btn-primary btn-sm" onclick="App.showItineraryModal()"><i class="bi bi-plus"></i> Add Day</button>
            </div>
            ${days.length ? days.map(d => `
                <div class="stat-card" style="margin-bottom:1rem">
                    <h4>Day ${d.dayNumber}${d.title ? ': ' + esc(d.title) : ''}</h4>
                    ${d.items && d.items.length ? `<ul style="margin:0.5rem 0 0 1.25rem;">${d.items.map(i => `<li>${esc(i.title)}${i.location ? ' @ ' + esc(i.location) : ''}</li>`).join('')}</ul>` : '<p style="color:var(--text-muted)">No activities</p>'}
                </div>`).join('') :
                '<div class="empty-state"><i class="bi bi-map"></i><p>No itinerary yet</p></div>'}`;
    },

    async renderChecklist(el, tripId) {
        const items = this.isDemo
            ? (this.demoState?.checklist || []).filter(c => (c.tripId || 101) === tripId)
            : await API.checklist.list(tripId);
        el.innerHTML = `
            <div class="page-header"><h3>Packing Checklist</h3>
                <button class="btn btn-primary btn-sm" onclick="App.showChecklistModal()"><i class="bi bi-plus"></i> Add Item</button>
            </div>
            ${items.length ? `<div class="table-wrap"><table>
                <thead><tr><th>Item</th><th>Category</th><th>My Status</th></tr></thead>
                <tbody>${items.map(i => `<tr>
                    <td>${esc(i.itemName)}</td><td>${esc(i.category || '-')}</td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button class="btn btn-sm ${i.myStatus === 'BRINGING' ? 'btn-primary' : 'btn-outline'}" onclick="App.assignChecklist(${tripId},${i.id},'BRINGING')">Bringing</button>
                        <button class="btn btn-sm ${i.myStatus === 'NOT_BRINGING' ? 'btn-primary' : 'btn-outline'}" onclick="App.assignChecklist(${tripId},${i.id},'NOT_BRINGING')">Not Bringing</button>
                    </td>
                </tr>`).join('')}</tbody></table></div>` :
                '<div class="empty-state"><i class="bi bi-backpack"></i><p>No checklist items</p></div>'}`;
    },

    async renderMemories(el, tripId) {
        const memories = this.isDemo
            ? (this.demoState?.memories || []).filter(m => (m.tripId || 101) === tripId)
            : await API.memories.list(tripId);
        el.innerHTML = `
            <div class="page-header"><h3>Memory Vault</h3>
                <button class="btn btn-primary btn-sm" onclick="App.showMemoryModal()"><i class="bi bi-plus"></i> Add Memory</button>
            </div>
            ${memories.length ? memories.map(m => `
                <div class="stat-card" style="margin-bottom:1rem">
                    <strong>${esc(m.userName)}</strong> · ${fmtDate(m.memoryDate || m.createdAt)}
                    <p style="margin:0.5rem 0;">${esc(m.caption || '')}</p>
                    <button class="btn btn-sm btn-outline" onclick="App.likeMemory(${tripId},${m.id})">
                        <i class="bi bi-heart${m.likedByCurrentUser ? '-fill' : ''}"></i> ${m.likeCount}
                    </button>
                </div>`).join('') :
                '<div class="empty-state"><i class="bi bi-camera"></i><p>No memories yet</p></div>'}`;
    },

    async renderSafety(el, tripId) {
        let info;
        if (this.isDemo) {
            info = (this.demoState.emergencies && this.demoState.emergencies[tripId]) || (tripId === 101 ? this.demoState.emergency : {}) || {};
        } else {
            info = await API.emergency.get(tripId).catch(() => ({}));
        }
        el.innerHTML = `
            <div class="page-header"><h3>Emergency &amp; Safety Info</h3></div>
            <form id="emergencyForm" class="stat-card">
                <div class="form-group"><label>Hotel / Stay Details</label><input name="hotelDetails" value="${esc(info.hotelDetails || '')}"></div>
                <div class="form-group"><label>Vehicle / Transit</label><input name="vehicleDetails" value="${esc(info.vehicleDetails || '')}"></div>
                <div class="form-group"><label>Driver / Local Contact</label><input name="driverContact" value="${esc(info.driverContact || '')}"></div>
                <div class="form-group"><label>Trip Leader Contact</label><input name="leaderContact" value="${esc(info.leaderContact || '')}"></div>
                <div class="form-group"><label>Emergency Helpline Numbers</label><input name="emergencyNumbers" value="${esc(info.emergencyNumbers || '')}"></div>
                <div class="form-group"><label>Live Location Link</label><input name="liveLocationUrl" value="${esc(info.liveLocationUrl || '')}"></div>
                <div class="form-group"><label>Medical &amp; Allergy Notes</label><textarea name="medicalInfo" rows="2">${esc(info.medicalInfo || '')}</textarea></div>
                <button type="submit" class="btn btn-primary btn-sm"><i class="bi bi-shield-check"></i> Save Safety Details</button>
            </form>`;
        document.getElementById('emergencyForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            data.tripId = tripId;
            if (this.isDemo) {
                if (!this.demoState.emergencies) this.demoState.emergencies = {};
                this.demoState.emergencies[tripId] = data;
                if (tripId === 101) this.demoState.emergency = data;
                this.saveDemoState();
                this.toast('Emergency safety info updated', 'success');
                return;
            }
            try {
                await API.emergency.save(data);
                this.toast('Emergency safety info updated', 'success');
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    async renderTimeline(el, tripId) {
        const logs = this.isDemo ? (this.demoState?.timeline || []) : await API.trips.timeline(tripId);
        el.innerHTML = logs.length ?
            `<div class="timeline">${logs.map(l => `
                <div class="timeline-item">
                    <div class="time">${fmtDateTime(l.createdAt)}</div>
                    <div>${esc(l.description)}</div>
                </div>`).join('')}</div>` :
            '<div class="empty-state"><i class="bi bi-clock-history"></i><p>No activity yet</p></div>';
    },

    showCreateTripModal() {
        const draft = JSON.parse(localStorage.getItem(this.draftKey) || '{}');
        this.showModal('Create Trip', `
            <form id="createTripForm">
                <div class="form-group"><label>Trip Name</label><input name="name" required value="${esc(draft.name || '')}"></div>
                <div class="form-group"><label>Destination</label><input name="destination" required value="${esc(draft.destination || '')}"></div>
                <div class="form-group"><label>Start Date</label><input type="date" name="startDate" required value="${draft.startDate || ''}"></div>
                <div class="form-group"><label>End Date</label><input type="date" name="endDate" required value="${draft.endDate || ''}"></div>
                <div class="form-group"><label>Budget (₹)</label><input type="number" name="budget" required min="0" value="${draft.budget || ''}"></div>
                <div class="form-group"><label>Max Members</label><input type="number" name="maxMembers" value="${draft.maxMembers || 20}" min="2"></div>
                <div class="form-group"><label>Description</label><textarea name="description">${esc(draft.description || '')}</textarea></div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Create</button>
                </div>
            </form>`);

        const form = document.getElementById('createTripForm');
        form.addEventListener('input', () => {
            localStorage.setItem(this.draftKey, JSON.stringify(Object.fromEntries(new FormData(form))));
        });
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form));
            data.budget = parseFloat(data.budget);
            data.maxMembers = parseInt(data.maxMembers, 10);
            if (data.endDate < data.startDate) {
                this.toast('End date cannot be before start date', 'error');
                return;
            }
            if (this.isDemo) {
                this.loadDemoState();
                const newTripId = Date.now();
                this.demoState.trips.unshift({
                    id: newTripId,
                    name: data.name,
                    destination: data.destination,
                    startDate: data.startDate,
                    endDate: data.endDate,
                    budget: data.budget || 0,
                    inviteCode: 'TRIP' + Math.floor(1000 + Math.random() * 9000),
                    status: 'PLANNING',
                    memberCount: 1,
                    totalSpent: 0
                });
                if (!this.demoState.tripMembers) this.demoState.tripMembers = {};
                this.demoState.tripMembers[newTripId] = [
                    { userId: this.user.id, userName: this.user.name.replace(/ \(.*\)$/, ''), role: 'LEADER', userEmail: this.user.email }
                ];
                this.demoState.timeline.unshift({ createdAt: new Date().toISOString(), description: `${this.user.name} created trip "${data.name}"` });
                this.saveDemoState();
                localStorage.removeItem(this.draftKey);
                this.closeModal();
                this.toast('Demo trip created!', 'success');
                this.loadTrips();
                return;
            }
            try {
                await API.trips.create(data);
                localStorage.removeItem(this.draftKey);
                this.closeModal();
                this.toast('Trip created!', 'success');
                this.loadTrips();
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    showJoinModal() {
        this.showModal('Join Trip', `
            <form id="joinTripForm">
                <div class="form-group"><label>Invite Code</label><input name="inviteCode" required placeholder="e.g. GOA2026" style="text-transform:uppercase"></div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Join</button>
                </div>
            </form>`);
        document.getElementById('joinTripForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const code = (new FormData(e.target).get('inviteCode') || '').trim().toUpperCase();
            if (this.isDemo) {
                this.loadDemoState();
                const found = this.demoState.trips.find(t => t.inviteCode === code) || this.demoState.trips[0];
                if (found && this.user) {
                    const list = this.getDemoMembers(found.id);
                    if (!list.some(m => m.userEmail.toLowerCase() === this.user.email.toLowerCase())) {
                        list.push({
                            userId: this.user.id,
                            userName: this.user.name.replace(/ \(.*\)$/, ''),
                            role: 'MEMBER',
                            userEmail: this.user.email
                        });
                        if (!this.demoState.tripMembers) this.demoState.tripMembers = {};
                        this.demoState.tripMembers[found.id] = list;
                        found.memberCount = list.length;
                        this.saveDemoState();
                    }
                }
                this.closeModal();
                this.toast(`Joined "${found.name}"!`, 'success');
                this.openTrip(found.id);
                return;
            }
            try {
                const trip = await API.trips.join(code);
                this.closeModal();
                this.toast('Joined trip!', 'success');
                this.openTrip(trip.id);
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    showExpenseModal() {
        this.showModal('Add Expense', `
            <form id="expenseForm">
                <div class="form-group"><label>Title</label><input name="title" required></div>
                <div class="form-group"><label>Amount (₹)</label><input type="number" name="amount" required min="1" step="0.01"></div>
                <div class="form-group"><label>Category</label>
                    <select name="category" required>
                        ${['FOOD','FUEL','HOTEL','SHOPPING','TICKETS','TOLL','MEDICAL','MISCELLANEOUS'].map(c => `<option value="${c}">${c}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group"><label>Date</label><input type="date" name="expenseDate" required value="${new Date().toISOString().slice(0,10)}"></div>
                <div class="form-group"><label>Notes</label><textarea name="notes"></textarea></div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Add</button>
                </div>
            </form>`);
        document.getElementById('expenseForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            data.tripId = this.currentTrip.id;
            data.amount = parseFloat(data.amount);
            if (this.isDemo) {
                this.loadDemoState();
                this.demoState.expenses.unshift({
                    id: Date.now(),
                    tripId: data.tripId,
                    title: data.title,
                    amount: data.amount,
                    category: data.category,
                    paidBy: this.user.id,
                    paidByName: this.user.name.replace(' (Demo)', ''),
                    expenseDate: data.expenseDate
                });
                const trip = this.demoState.trips.find(t => t.id === data.tripId);
                if (trip) trip.totalSpent = (trip.totalSpent || 0) + data.amount;
                this.demoState.timeline.unshift({ createdAt: new Date().toISOString(), description: `${this.user.name} added expense "${data.title}" (₹${data.amount})` });
                this.saveDemoState();
                this.closeModal();
                this.toast('Expense added', 'success');
                this.loadTab();
                return;
            }
            try {
                await API.expenses.create(data);
                this.closeModal();
                this.toast('Expense added', 'success');
                this.loadTab();
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    showItineraryModal() {
        this.showModal('Add Itinerary Day', `
            <form id="itineraryForm">
                <div class="form-group"><label>Day Number</label><input type="number" name="dayNumber" required min="1" value="1"></div>
                <div class="form-group"><label>Title</label><input name="title" placeholder="e.g. Arrival Day"></div>
                <div class="form-group"><label>Activity</label><input name="itemTitle" placeholder="e.g. Beach Sunset Walk"></div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Add</button>
                </div>
            </form>`);
        document.getElementById('itineraryForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            data.tripId = this.currentTrip.id;
            data.dayNumber = parseInt(data.dayNumber, 10);
            if (this.isDemo) {
                this.loadDemoState();
                let day = this.demoState.itinerary.find(d => d.dayNumber === data.dayNumber && (d.tripId || 101) === data.tripId);
                if (!day) {
                    day = { id: Date.now(), tripId: data.tripId, dayNumber: data.dayNumber, title: data.title, items: [] };
                    this.demoState.itinerary.push(day);
                    this.demoState.itinerary.sort((a, b) => a.dayNumber - b.dayNumber);
                }
                if (data.itemTitle) day.items.push({ id: Date.now() + 1, title: data.itemTitle });
                this.saveDemoState();
                this.closeModal();
                this.toast('Day updated', 'success');
                this.loadTab();
                return;
            }
            try {
                await API.itinerary.create(data);
                this.closeModal();
                this.toast('Day added', 'success');
                this.loadTab();
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    showChecklistModal() {
        this.showModal('Add Checklist Item', `
            <form id="checklistForm">
                <div class="form-group"><label>Item</label><input name="itemName" required placeholder="e.g. Power Bank"></div>
                <div class="form-group"><label>Category</label><input name="category" placeholder="e.g. Electronics"></div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Add</button>
                </div>
            </form>`);
        document.getElementById('checklistForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            data.tripId = this.currentTrip.id;
            if (this.isDemo) {
                this.loadDemoState();
                this.demoState.checklist.push({ id: Date.now(), tripId: data.tripId, itemName: data.itemName, category: data.category || 'General', myStatus: 'NOT_BRINGING' });
                this.saveDemoState();
                this.closeModal();
                this.toast('Item added', 'success');
                this.loadTab();
                return;
            }
            try {
                await API.checklist.create(data);
                this.closeModal();
                this.toast('Item added', 'success');
                this.loadTab();
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    showMemoryModal() {
        this.showModal('Add Memory', `
            <form id="memoryForm">
                <div class="form-group"><label>Caption</label><textarea name="caption" required></textarea></div>
                <div class="form-group"><label>Location</label><input name="location"></div>
                <div class="form-group"><label>Date</label><input type="date" name="memoryDate" value="${new Date().toISOString().slice(0,10)}"></div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">Save</button>
                </div>
            </form>`);
        document.getElementById('memoryForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target));
            data.tripId = this.currentTrip.id;
            if (this.isDemo) {
                this.loadDemoState();
                this.demoState.memories.unshift({
                    id: Date.now(),
                    tripId: data.tripId,
                    userName: this.user.name,
                    memoryDate: data.memoryDate,
                    caption: data.caption,
                    likeCount: 0,
                    likedByCurrentUser: false
                });
                this.saveDemoState();
                this.closeModal();
                this.toast('Memory saved', 'success');
                this.loadTab();
                return;
            }
            try {
                await API.memories.create(data);
                this.closeModal();
                this.toast('Memory saved', 'success');
                this.loadTab();
            } catch (err) { this.toast(err.message, 'error'); }
        });
    },

    async assignChecklist(tripId, itemId, status) {
        if (this.isDemo) {
            this.loadDemoState();
            const item = this.demoState.checklist.find(i => i.id === itemId);
            if (item) item.myStatus = status;
            this.saveDemoState();
            this.toast('Checklist updated', 'success');
            this.loadTab();
            return;
        }
        try {
            await API.checklist.assign({ tripId, itemId, status });
            this.toast('Updated', 'success');
            this.loadTab();
        } catch (err) { this.toast(err.message, 'error'); }
    },

    async likeMemory(tripId, memoryId) {
        if (this.isDemo) {
            this.loadDemoState();
            const mem = this.demoState.memories.find(m => m.id === memoryId);
            if (mem) {
                mem.likedByCurrentUser = !mem.likedByCurrentUser;
                mem.likeCount += mem.likedByCurrentUser ? 1 : -1;
                this.saveDemoState();
            }
            this.loadTab();
            return;
        }
        try {
            await API.memories.like(tripId, memoryId);
            this.loadTab();
        } catch (err) { this.toast(err.message, 'error'); }
    },

    showModal(title, body) {
        document.getElementById('modal').innerHTML = `<h3>${esc(title)}</h3>${body}`;
        document.getElementById('modal').classList.remove('hidden');
        document.getElementById('modalOverlay').classList.remove('hidden');
    },

    closeModal() {
        document.getElementById('modal').classList.add('hidden');
        document.getElementById('modalOverlay').classList.add('hidden');
    },

    showUpiPayment(toName, amount, tripId) {
        const upiNote = `TripSync Trip #${tripId} Settlement`;
        const upiUrl = `upi://pay?pn=${encodeURIComponent(toName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(upiNote)}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUrl)}`;
        const body = `
            <div style="text-align:center;padding:0.5rem 0;">
                <p style="margin-bottom:0.75rem;font-size:1.1rem;">Settling <strong>₹${amount}</strong> with <strong>${esc(toName)}</strong></p>
                <div style="display:inline-block;padding:12px;background:#ffffff;border-radius:12px;border:1px solid var(--border);margin-bottom:1rem;box-shadow:var(--shadow);">
                    <img src="${qrUrl}" alt="UPI QR Code" style="width:200px;height:200px;display:block;">
                </div>
                <p class="text-muted" style="font-size:0.85rem;margin-bottom:1rem;">Scan with GPay, PhonePe, Paytm, BHIM or any UPI app</p>
                <div class="modal-actions" style="justify-content:center;gap:0.75rem;">
                    <a href="${upiUrl}" class="btn btn-primary" style="text-decoration:none;display:inline-flex;align-items:center;gap:0.4rem;">
                        <i class="bi bi-phone"></i> Open UPI App
                    </a>
                    <button type="button" class="btn btn-outline" onclick="App.closeModal()">Close</button>
                </div>
            </div>
        `;
        this.showModal('UPI Payment & QR Code', body);
    },

    copyInvite(code) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code)
                .then(() => this.toast('Invite code copied!', 'success'))
                .catch(() => this.toast('Invite code: ' + code, 'success'));
        } else {
            this.toast('Invite code: ' + code, 'success');
        }
    },

    toast(msg, type = '') {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.className = 'toast ' + type;
        el.classList.remove('hidden');
        if (this.toastTimer) clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
    },

    startNotificationPolling() {
        if (!this.user || this.isDemo || this.pollTimer) return;
        this.pollTimer = setInterval(async () => {
            if (!this.user || this.isDemo) return;
            try {
                const notes = await API.notifications.list();
                if (notes && notes.length) {
                    this.toast(notes[0].message);
                    await API.notifications.markRead().catch(() => {});
                }
            } catch { /* silent */ }
        }, 30000);
    }
};

function esc(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function fmtDate(d) {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtDateTime(d) {
    if (!d) return '';
    return new Date(d).toLocaleString('en-IN');
}

function debounce(fn, ms) {
    let timer;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), ms);
    };
}

document.addEventListener('DOMContentLoaded', () => App.init());
