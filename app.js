/**
 * ==========================================================================
 * HORIZON SAAS Countdown - Business Logic & DOM Controller
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    let events = [];
    let currentFilter = 'all';
    let currentSearchQuery = '';
    let currentSortOption = 'targetAsc';
    let countdownIntervalId = null;
    let selectedEventId = null;
    let eventToDeleteId = null;
    let userName = '';

    // Category Icon Mapping
    const categoryIcons = {
        Personal: 'person',
        Work: 'business_center',
        Travel: 'flight',
        Other: 'category'
    };

    // --- DOM Elements ---
    const eventsGrid = document.getElementById('events-grid');
    const userNameEl = document.getElementById('user-name');
    const editNameIcon = document.querySelector('.edit-name-icon');
    const emptyState = document.getElementById('empty-state');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    const filterTabs = document.querySelectorAll('.filter-tab');
    
    // Top-level triggers
    const btnAddEvent = document.getElementById('btn-add-event');
    const btnEmptyAdd = document.getElementById('btn-empty-add');
    const btnStatsAction = document.getElementById('btn-stats-action');

    // Bento Elements
    const bentoUrgentCard = document.getElementById('bento-urgent-card');
    const urgentTitle = document.getElementById('urgent-title');
    const urgentDesc = document.getElementById('urgent-desc');
    const urgentDDay = document.getElementById('urgent-dday');
    const urgentDate = document.getElementById('urgent-date');
    const urgentProgressPercent = document.getElementById('urgent-progress-percent');
    const urgentProgressFill = document.getElementById('urgent-progress-fill');
    const statsSummary = document.getElementById('stats-summary');
    
    // Event Form Modal Elements
    const eventModal = document.getElementById('event-modal');
    const eventForm = document.getElementById('event-form');
    const modalTitleText = document.getElementById('modal-title');
    const eventIdInput = document.getElementById('event-id');
    const eventTitleInput = document.getElementById('event-title-input');
    const eventDateInput = document.getElementById('event-date-input');
    const eventCategoryInput = document.getElementById('event-category');
    const categoryButtons = document.querySelectorAll('.category-btn');
    const btnCancelEvent = document.getElementById('btn-cancel-event');
    const btnCloseEventModal = document.getElementById('btn-close-event-modal');

    // Detail Modal Elements
    const detailModal = document.getElementById('detail-modal');
    const btnCloseDetailModal = document.getElementById('btn-close-detail-modal');
    const detailCategoryBadge = document.getElementById('detail-category-badge');
    const detailTitle = document.getElementById('detail-title');
    const detailDates = document.getElementById('detail-dates');
    const timerDays = document.getElementById('timer-days');
    const timerHours = document.getElementById('timer-hours');
    const timerMinutes = document.getElementById('timer-minutes');
    const timerSeconds = document.getElementById('timer-seconds');
    const detailProgressPercent = document.getElementById('detail-progress-percent');
    const detailProgressSlider = document.getElementById('detail-progress-slider');
    const detailNotesTextarea = document.getElementById('detail-notes-textarea');
    const eventProgressInput = document.getElementById('event-progress-input');
    const eventProgressVal = document.getElementById('event-progress-val');
    const btnSaveNotes = document.getElementById('btn-save-notes');
    const btnDetailComplete = document.getElementById('btn-detail-complete');
    const textDetailComplete = document.getElementById('text-detail-complete');
    const iconDetailComplete = document.getElementById('icon-detail-complete');
    const detailDatePicker = document.getElementById('detail-date-picker');
    const detailCategoryDropdown = document.getElementById('detail-category-dropdown');
    const btnDetailDelete = document.getElementById('btn-detail-delete');

    // Confirm Modal Elements
    const confirmModal = document.getElementById('confirm-modal');
    const btnCloseConfirmModal = document.getElementById('btn-close-confirm-modal');
    const btnConfirmCancel = document.getElementById('btn-confirm-cancel');
    const btnConfirmDelete = document.getElementById('btn-confirm-delete');

    // --- Helper Functions ---

    // Generate random name as default fallback (Korean names)
    const getRandomName = () => {
        const defaultNames = ["홍길동", "김민수", "이영희", "박지은", "최성민", "정다은", "강현우", "윤서연", "한도윤", "송민지"];
        return defaultNames[Math.floor(Math.random() * defaultNames.length)];
    };

    // Load user profile name
    const loadUserProfile = () => {
        const storedName = localStorage.getItem('moment_username');
        if (storedName && storedName.trim()) {
            userName = storedName.trim();
        } else {
            userName = getRandomName();
            localStorage.setItem('moment_username', userName);
        }
        if (userNameEl) userNameEl.textContent = userName;
    };

    // Parse date safely as local midnight (supporting YYYY-MM-DD and YYYY/MM/DD formats)
    const parseLocalDate = (dateStr) => {
        if (!dateStr) return new Date();
        const delimiter = dateStr.includes('/') ? '/' : '-';
        const parts = dateStr.split(delimiter);
        if (parts.length !== 3) return new Date();
        return new Date(parts[0], parts[1] - 1, parts[2]);
    };

    // Format Date to YYYY-MM-DD
    const formatDateStr = (date) => {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    // Calculate D-Day diff in integer days
    const getDDayDiff = (targetDateStr) => {
        if (!targetDateStr) return 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const target = parseLocalDate(targetDateStr);
        target.setHours(0, 0, 0, 0);

        const timeDiff = target.getTime() - today.getTime();
        const diff = Math.round(timeDiff / (1000 * 60 * 60 * 24));
        return isNaN(diff) ? 0 : diff;
    };

    // Format D-Day output string
    const formatDDayText = (diff, completed = false) => {
        if (completed) return '✓ 완료';
        if (diff === 0) return 'D-Day';
        return diff > 0 ? `D-${diff}` : `기한지남 (D+${Math.abs(diff)})`;
    };

    // Check D-Day category
    const getDDayCategory = (diff, completed = false) => {
        if (completed) return 'passed';
        if (diff === 0) return 'today';
        return diff > 0 ? 'upcoming' : 'overdue';
    };

    // Get event progress percentage (elapsed time vs total duration)
    const calculateProgress = (event) => {
        const created = parseLocalDate(event.createdAt).getTime();
        const target = parseLocalDate(event.targetDate).getTime();
        const now = new Date().getTime();

        if (now >= target) return 100;
        if (created >= target) return 100;
        if (now <= created) return 0;

        const total = target - created;
        const elapsed = now - created;
        return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
    };

    // Load events from LocalStorage
    const loadEvents = () => {
        const stored = localStorage.getItem('moment_dday_events');
        if (stored) {
            events = JSON.parse(stored);
            // Migrate old schema items if missing category, notes, completed state or manual progress
            let migrated = false;
            events = events.map(ev => {
                if (!ev.category) {
                    ev.category = 'Personal';
                    migrated = true;
                }
                if (ev.notes === undefined) {
                    ev.notes = '';
                    migrated = true;
                }
                if (ev.completed === undefined) {
                    const diff = getDDayDiff(ev.targetDate);
                    ev.completed = diff < 0; // Default to true if already passed
                    migrated = true;
                }
                if (ev.progress === undefined) {
                    ev.progress = ev.completed ? 100 : calculateProgress(ev);
                    migrated = true;
                }
                return ev;
            });
            if (migrated) saveEvents();
        } else {
            const todayStr = formatDateStr(new Date());
            events = [
                {
                    id: "1719321600000",
                    title: "내 차량 정기 점검",
                    targetDate: "2026-12-31",
                    createdAt: todayStr,
                    category: "Work",
                    notes: "엔진 오일 교체 및 타이어 마모 체크 필수",
                    completed: false,
                    progress: 25
                },
                {
                    id: "1719300000000",
                    title: "여름 휴가 (제주도)",
                    targetDate: "2026-08-10",
                    createdAt: todayStr,
                    category: "Travel",
                    notes: "렌터카 예약, 비행기 티켓 확인",
                    completed: false,
                    progress: 10
                },
                {
                    id: "1719200000000",
                    title: "100일 독서 프로젝트 시작",
                    targetDate: "2026-03-15",
                    createdAt: "2026-01-01",
                    category: "Personal",
                    notes: "하루 30페이지씩 꾸준히 읽기",
                    completed: true,
                    progress: 100
                }
            ];
            saveEvents();
        }
    };

    // Save events to LocalStorage
    const saveEvents = () => {
        localStorage.setItem('moment_dday_events', JSON.stringify(events));
    };

    // Find the closest upcoming D-Day to display in the Bento Urgent Card (excluding completed ones, priority to overdue)
    const getUrgentEvent = () => {
        const upcomingEvents = events.filter(ev => !ev.completed);
        if (upcomingEvents.length === 0) return null;
        
        // Sort by target date diff ascending so overdue (diff < 0) and closest upcoming (diff >= 0) come first
        upcomingEvents.sort((a, b) => getDDayDiff(a.targetDate) - getDDayDiff(b.targetDate));
        return upcomingEvents[0];
    };

    // Toggle completed state of an event
    const toggleEventCompletion = (id) => {
        const index = events.findIndex(ev => ev.id === id);
        if (index !== -1) {
            events[index].completed = !events[index].completed;
            if (events[index].completed) {
                events[index].progress = 100;
            } else {
                if (events[index].progress === 100) {
                    events[index].progress = 95;
                }
            }
            saveEvents();
            renderEvents();
            
            // If the detail modal is open for this event, update its UI
            if (selectedEventId === id) {
                openDetailModal(events[index]);
            }
        }
    };

    // --- UI Render Controller ---

    const renderEvents = () => {
        // Toggle Bento Grid visibility based on active filter tab
        const bentoGridSection = document.querySelector('.bento-grid');
        if (bentoGridSection) {
            if (currentFilter === 'all') {
                bentoGridSection.classList.remove('hidden');
            } else {
                bentoGridSection.classList.add('hidden');
            }
        }

        // 1. Render Bento Stats Card Summary
        const upcomingCount = events.filter(ev => !ev.completed && getDDayDiff(ev.targetDate) >= 0).length;
        const totalCount = events.length;
        
        if (totalCount === 0) {
            statsSummary.textContent = "현재 진행 중인 디데이가 없습니다. 새로운 마일스톤을 추가해 보세요!";
        } else {
            statsSummary.textContent = `현재 총 ${totalCount}개의 일정 중 진행 중인 디데이는 ${upcomingCount}개입니다. 화이팅!`;
        }

        // 2. Render Bento Urgent Card
        const urgentEvent = getUrgentEvent();
        if (urgentEvent) {
            bentoUrgentCard.style.cursor = 'pointer';
            bentoUrgentCard.classList.remove('border-outline');
            
            // Render details
            const diff = getDDayDiff(urgentEvent.targetDate);
            const ddayText = formatDDayText(diff, urgentEvent.completed);
            const progress = urgentEvent.progress;

            urgentTitle.textContent = urgentEvent.title;
            urgentDesc.textContent = urgentEvent.notes || "중요 일정이 다가오고 있습니다. 남은 마일스톤 일정을 확인해 보세요.";
            urgentDDay.textContent = ddayText;
            urgentDate.textContent = urgentEvent.targetDate;
            urgentProgressPercent.textContent = `${progress}%`;
            urgentProgressFill.style.width = `${progress}%`;

            if (diff < 0 && !urgentEvent.completed) {
                bentoUrgentCard.classList.add('overdue');
            } else {
                bentoUrgentCard.classList.remove('overdue');
            }
        } else {
            // Default Empty state in bento
            bentoUrgentCard.style.cursor = 'default';
            bentoUrgentCard.classList.add('border-outline');
            bentoUrgentCard.classList.remove('overdue');
            
            urgentTitle.textContent = "진행 중인 일정이 없습니다";
            urgentDesc.textContent = "새로운 일정을 추가하면 다가오는 가장 빠른 디데이가 이곳에 요약 표시됩니다.";
            urgentDDay.textContent = "-";
            urgentDate.textContent = "-";
            urgentProgressPercent.textContent = "0%";
            urgentProgressFill.style.width = "0%";
        }

        // 3. Render Other Event Cards Grid
        eventsGrid.innerHTML = '';
        
        // Filter elements
        let filtered = events.filter(event => {
            const diff = getDDayDiff(event.targetDate);
            
            // Search text check
            const matchesSearch = event.title.toLowerCase().includes(currentSearchQuery.toLowerCase());
            
            // Tab filter check
            if (currentFilter === 'all') return matchesSearch;
            if (currentFilter === 'upcoming') return matchesSearch && !event.completed && diff >= 0;
            if (currentFilter === 'passed') return matchesSearch && (event.completed || diff < 0);
            return false;
        });

        // Exclude the featured urgent event from list ONLY when in 'all' view (where bento is visible)
        if (currentFilter === 'all' && urgentEvent && currentSearchQuery === '') {
            filtered = filtered.filter(ev => ev.id !== urgentEvent.id);
        }

        // Sort elements
        filtered.sort((a, b) => {
            const diffA = getDDayDiff(a.targetDate);
            const diffB = getDDayDiff(b.targetDate);
            
            if (currentSortOption === 'targetAsc') {
                return diffA - diffB;
            } else if (currentSortOption === 'targetDesc') {
                return diffB - diffA;
            } else if (currentSortOption === 'createdDesc') {
                return Number(b.id) - Number(a.id);
            } else if (currentSortOption === 'createdAsc') {
                return Number(a.id) - Number(b.id);
            }
            return 0;
        });

        // Toggle empty state based on the filtered results to handle all filters properly
        if (filtered.length === 0) {
            emptyState.classList.remove('hidden');
            eventsGrid.classList.add('hidden');
            
            const emptyTitle = emptyState.querySelector('h3');
            const emptyDesc = emptyState.querySelector('p');
            const btnEmpty = document.getElementById('btn-empty-add');
            
            if (events.length === 0) {
                if (emptyTitle) emptyTitle.textContent = "일정이 없습니다";
                if (emptyDesc) emptyDesc.textContent = "소중한 순간이나 계획을 디데이로 등록하고 관리해 보세요.";
                if (btnEmpty) btnEmpty.classList.remove('hidden');
            } else {
                if (emptyTitle) emptyTitle.textContent = "조건에 맞는 일정이 없습니다";
                if (emptyDesc) emptyDesc.textContent = "검색어나 필터 조건을 변경해 보세요.";
                if (btnEmpty) btnEmpty.classList.add('hidden');
            }
        } else {
            emptyState.classList.add('hidden');
            eventsGrid.classList.remove('hidden');

            filtered.forEach(event => {
                const diff = getDDayDiff(event.targetDate);
                const isCompleted = event.completed;
                const text = formatDDayText(diff, isCompleted);
                const cat = getDDayCategory(diff, isCompleted);
                const progress = isCompleted ? 100 : event.progress;
                const iconName = categoryIcons[event.category] || 'category';

                const card = document.createElement('div');
                card.className = `event-card ${cat} ${isCompleted ? 'completed' : ''}`;
                card.dataset.id = event.id;
                
                card.innerHTML = `
                    <div class="event-card-header">
                        <div class="card-todo-checkbox ${isCompleted ? 'checked' : ''}" title="${isCompleted ? '미완료 처리' : '완료 처리'}">
                            <span class="material-symbols-outlined check-icon">${isCompleted ? 'check_circle' : 'radio_button_unchecked'}</span>
                        </div>
                        <div class="card-category-indicator" title="${event.category}">
                            <span class="material-symbols-outlined">${iconName}</span>
                        </div>
                        <h4 class="event-card-title">${escapeHTML(event.title)}</h4>
                        <span class="dday-badge ${cat}">${text}</span>
                    </div>
                    <div class="event-card-dates">
                        <div class="event-date-row">
                            <span class="material-symbols-outlined">calendar_today</span>
                            <span>목표일: ${event.targetDate}</span>
                        </div>
                        <div class="event-date-row">
                            <span class="material-symbols-outlined">edit_note</span>
                            <span>등록일: ${event.createdAt}</span>
                        </div>
                    </div>
                    <div class="card-progress-container">
                        <div class="card-progress-labels">
                            <span>진행률</span>
                            <span>${progress}%</span>
                        </div>
                        <div class="card-progress-bar-bg">
                            <div class="card-progress-bar-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>
                    <div class="card-actions">
                        <button class="btn-icon edit" title="수정" aria-label="수정">
                            <span class="material-symbols-outlined">edit</span>
                        </button>
                        <button class="btn-icon delete" title="삭제" aria-label="삭제">
                            <span class="material-symbols-outlined">delete</span>
                        </button>
                    </div>
                `;

                // Add Card event listeners
                card.addEventListener('click', (e) => {
                    if (e.target.closest('.card-todo-checkbox')) {
                        e.stopPropagation();
                        toggleEventCompletion(event.id);
                    } else if (e.target.closest('.edit')) {
                        e.stopPropagation();
                        openEditModal(event);
                    } else if (e.target.closest('.delete')) {
                        e.stopPropagation();
                        openConfirmModal(event.id);
                    } else {
                        openDetailModal(event);
                    }
                });

                eventsGrid.appendChild(card);
            });
        }
    };

    // Helper to prevent XSS
    const escapeHTML = (str) => {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    };

    // --- Live Countdown Modal Logic ---
    
    const startCountdown = (targetDateStr) => {
        if (countdownIntervalId) clearInterval(countdownIntervalId);

        const updateTimer = () => {
            const targetTime = parseLocalDate(targetDateStr).getTime();
            const now = new Date().getTime();
            
            let timeDiff = targetTime - now;
            let isPassed = timeDiff < 0;
            
            if (isPassed) {
                timeDiff = Math.abs(timeDiff);
            }

            // Calculate exact segments
            const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

            // Render text
            timerDays.textContent = String(days).padStart(2, '0');
            timerHours.textContent = String(hours).padStart(2, '0');
            timerMinutes.textContent = String(minutes).padStart(2, '0');
            timerSeconds.textContent = String(seconds).padStart(2, '0');
        };

        updateTimer();
        countdownIntervalId = setInterval(updateTimer, 1000);
    };

    const stopCountdown = () => {
        if (countdownIntervalId) {
            clearInterval(countdownIntervalId);
            countdownIntervalId = null;
        }
    };

    // --- Modal View Handlers ---

    // Open Add/Edit Event Modal
    const openAddModal = () => {
        modalTitleText.textContent = 'Create New D-Day';
        eventIdInput.value = '';
        eventForm.reset();
        
        // Reset category button selection to default 'Personal'
        categoryButtons.forEach(btn => {
            if (btn.dataset.category === 'Personal') {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        eventCategoryInput.value = 'Personal';
        
        // Set target date default to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        eventDateInput.value = formatDateStr(tomorrow);
        
        // Reset progress slider to 0
        eventProgressInput.value = 0;
        eventProgressVal.textContent = '0%';
        
        eventModal.classList.remove('hidden');
        eventTitleInput.focus();
    };

    const openEditModal = (event) => {
        modalTitleText.textContent = 'Edit D-Day';
        eventIdInput.value = event.id;
        eventTitleInput.value = event.title;
        eventDateInput.value = event.targetDate;
        
        // Set active category button
        categoryButtons.forEach(btn => {
            if (btn.dataset.category === event.category) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        eventCategoryInput.value = event.category;
        
        // Load current event progress
        eventProgressInput.value = event.progress || 0;
        eventProgressVal.textContent = (event.progress || 0) + '%';
        
        eventModal.classList.remove('hidden');
        eventTitleInput.focus();
    };

    const closeEventModal = () => {
        eventModal.classList.add('hidden');
        eventForm.reset();
    };

    // Open Detail Countdown Modal
    const openDetailModal = (event) => {
        selectedEventId = event.id;
        const diff = getDDayDiff(event.targetDate);
        const isCompleted = event.completed;
        const text = formatDDayText(diff, isCompleted);
        const cat = getDDayCategory(diff, isCompleted);
        const progress = isCompleted ? 100 : (event.progress || 0);

        // Styling classes
        detailCategoryBadge.textContent = event.category;
        detailTitle.textContent = event.title;
        detailDates.textContent = `목표일: ${event.targetDate} | 등록일: ${event.createdAt}`;
        
        // Progress slider binding
        detailProgressPercent.textContent = `${progress}%`;
        detailProgressSlider.value = progress;
        
        // Note text content
        detailNotesTextarea.value = event.notes || '';
        
        // Date picker initial value
        if (detailDatePicker) {
            detailDatePicker.value = event.targetDate;
        }
        
        // Configure Complete button status
        if (isCompleted) {
            textDetailComplete.textContent = '미완료 처리';
            iconDetailComplete.textContent = 'undo';
            btnDetailComplete.className = 'btn btn-warning';
        } else {
            textDetailComplete.textContent = '완료 처리';
            iconDetailComplete.textContent = 'check_circle';
            btnDetailComplete.className = 'btn btn-success';
        }
        
        // Start counting down
        startCountdown(event.targetDate);

        detailModal.classList.remove('hidden');
    };

    const closeDetailModal = () => {
        detailModal.classList.add('hidden');
        stopCountdown();
        selectedEventId = null;
    };

    // Custom Confirmation Dialog Modals
    const openConfirmModal = (id) => {
        eventToDeleteId = id;
        confirmModal.classList.remove('hidden');
    };

    const closeConfirmModal = () => {
        confirmModal.classList.add('hidden');
        eventToDeleteId = null;
    };

    // --- Action & Submission Handlers ---

    // Handle Form Submit (Add or Edit)
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = eventIdInput.value;
        const title = eventTitleInput.value.trim();
        const targetDate = eventDateInput.value;
        const category = eventCategoryInput.value;
        
        if (!title || !targetDate) return;

        if (id) {
            // Edit mode
            const index = events.findIndex(ev => ev.id === id);
            if (index !== -1) {
                events[index].title = title;
                events[index].targetDate = targetDate;
                events[index].category = category;
                events[index].progress = parseInt(eventProgressInput.value);
                events[index].completed = (events[index].progress === 100);
            }
        } else {
            // Add mode
            const progressVal = parseInt(eventProgressInput.value);
            const newEvent = {
                id: Date.now().toString(),
                title: title,
                targetDate: targetDate,
                createdAt: formatDateStr(new Date()),
                category: category,
                notes: '',
                progress: progressVal,
                completed: (progressVal === 100)
            };
            events.push(newEvent);
        }

        saveEvents();
        renderEvents();
        closeEventModal();
    });

    // Save notes inside Detail Modal
    btnSaveNotes.addEventListener('click', () => {
        if (!selectedEventId) return;
        const noteText = detailNotesTextarea.value;
        
        const index = events.findIndex(ev => ev.id === selectedEventId);
        if (index !== -1) {
            events[index].notes = noteText;
            saveEvents();
            
            // Re-render dashboard behind it
            renderEvents();
            
            // Visual notice on button
            const originalText = btnSaveNotes.textContent;
            btnSaveNotes.textContent = 'Saved!';
            btnSaveNotes.style.backgroundColor = '#00e676';
            setTimeout(() => {
                btnSaveNotes.textContent = originalText;
                btnSaveNotes.style.backgroundColor = '';
            }, 1200);
        }
    });

    // Handle Event Deletion
    const deleteSelectedEvent = (id) => {
        events = events.filter(ev => ev.id !== id);
        saveEvents();
        renderEvents();
        
        if (selectedEventId === id) {
            closeDetailModal();
        }
        
        closeConfirmModal();
    };

    // Category button toggles in creation form
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            eventCategoryInput.value = btn.dataset.category;
        });
    });

    // --- Event Listeners Registration ---

    // Control bar triggers
    btnAddEvent.addEventListener('click', openAddModal);
    btnEmptyAdd.addEventListener('click', openAddModal);
    btnStatsAction.addEventListener('click', openAddModal);

    // Modal dismiss triggers
    btnCancelEvent.addEventListener('click', closeEventModal);
    btnCloseEventModal.addEventListener('click', closeEventModal);
    btnCloseDetailModal.addEventListener('click', closeDetailModal);
    btnCloseConfirmModal.addEventListener('click', closeConfirmModal);
    btnConfirmCancel.addEventListener('click', closeConfirmModal);

    // Slider Change Listeners
    if (eventProgressInput) {
        eventProgressInput.addEventListener('input', (e) => {
            eventProgressVal.textContent = e.target.value + '%';
        });
    }

    if (detailProgressSlider) {
        detailProgressSlider.addEventListener('input', (e) => {
            if (!selectedEventId) return;
            const val = parseInt(e.target.value);
            detailProgressPercent.textContent = val + '%';
            
            const index = events.findIndex(ev => ev.id === selectedEventId);
            if (index !== -1) {
                events[index].progress = val;
                const prevCompletedState = events[index].completed;
                events[index].completed = (val === 100);
                
                saveEvents();
                renderEvents();
                
                if (prevCompletedState !== events[index].completed) {
                    const isCompleted = events[index].completed;
                    if (isCompleted) {
                        textDetailComplete.textContent = '미완료 처리';
                        iconDetailComplete.textContent = 'undo';
                        btnDetailComplete.className = 'btn btn-warning';
                    } else {
                        textDetailComplete.textContent = '완료 처리';
                        iconDetailComplete.textContent = 'check_circle';
                        btnDetailComplete.className = 'btn btn-success';
                    }
                }
            }
        });
    }

    // Form inputs and filters
    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value;
        renderEvents();
    });

    sortSelect.addEventListener('change', (e) => {
        currentSortOption = e.target.value;
        renderEvents();
    });

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            renderEvents();
        });
    });

    // Detail Action triggers
    btnDetailComplete.addEventListener('click', () => {
        if (selectedEventId) {
            toggleEventCompletion(selectedEventId);
        }
    });

    // In-place Inline Editing for Detail Modal
    const detailTitle = document.getElementById('detail-title');
    if (detailTitle) {
        detailTitle.addEventListener('blur', () => {
            if (!selectedEventId) return;
            const newTitle = detailTitle.textContent.trim();
            if (!newTitle) {
                const originalEvent = events.find(ev => ev.id === selectedEventId);
                if (originalEvent) detailTitle.textContent = originalEvent.title;
                return;
            }
            
            const index = events.findIndex(ev => ev.id === selectedEventId);
            if (index !== -1) {
                events[index].title = newTitle;
                saveEvents();
                renderEvents();
                
                detailTitle.classList.add('saved-flash');
                setTimeout(() => detailTitle.classList.remove('saved-flash'), 1000);
            }
        });

        detailTitle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                detailTitle.blur();
            }
        });
    }

    if (detailDatePicker) {
        detailDatePicker.addEventListener('change', (e) => {
            if (!selectedEventId) return;
            const newDate = e.target.value;
            if (!newDate) return;
            
            const index = events.findIndex(ev => ev.id === selectedEventId);
            if (index !== -1) {
                events[index].targetDate = newDate;
                saveEvents();
                renderEvents();
                
                openDetailModal(events[index]);
            }
        });
    }

    const detailCategoryBadge = document.getElementById('detail-category-badge');
    if (detailCategoryBadge && detailCategoryDropdown) {
        detailCategoryBadge.addEventListener('click', (e) => {
            e.stopPropagation();
            detailCategoryDropdown.classList.toggle('hidden');
        });

        window.addEventListener('click', () => {
            detailCategoryDropdown.classList.add('hidden');
        });

        detailCategoryDropdown.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!selectedEventId) return;
                const newCat = btn.dataset.cat;
                
                const index = events.findIndex(ev => ev.id === selectedEventId);
                if (index !== -1) {
                    events[index].category = newCat;
                    saveEvents();
                    renderEvents();
                    
                    openDetailModal(events[index]);
                }
                detailCategoryDropdown.classList.add('hidden');
            });
        });
    }

    btnDetailDelete.addEventListener('click', () => {
        if (selectedEventId) {
            const id = selectedEventId;
            openConfirmModal(id);
        }
    });

    btnConfirmDelete.addEventListener('click', () => {
        if (eventToDeleteId) {
            deleteSelectedEvent(eventToDeleteId);
        }
    });

    // Bind click trigger for the Bento Urgent Card once
    bentoUrgentCard.addEventListener('click', () => {
        const urgentEvent = getUrgentEvent();
        if (urgentEvent) {
            openDetailModal(urgentEvent);
        }
    });

    // Handle inline username updates
    if (userNameEl) {
        userNameEl.addEventListener('blur', () => {
            let newName = userNameEl.textContent.trim();
            if (!newName) {
                newName = getRandomName();
                userNameEl.textContent = newName;
            }
            userName = newName;
            localStorage.setItem('moment_username', userName);
            
            // Visual green flash feedback
            userNameEl.classList.add('saved-flash');
            setTimeout(() => userNameEl.classList.remove('saved-flash'), 1000);
        });

        userNameEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                userNameEl.blur(); // Trigger save on blur
            }
        });
    }

    // Trigger edit selection on edit icon click
    if (editNameIcon && userNameEl) {
        editNameIcon.addEventListener('click', () => {
            userNameEl.focus();
            const range = document.createRange();
            range.selectNodeContents(userNameEl);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        });
    }

    // Dismiss modals by clicking on backdrop
    window.addEventListener('click', (e) => {
        if (e.target === eventModal) closeEventModal();
        if (e.target === detailModal) closeDetailModal();
        if (e.target === confirmModal) closeConfirmModal();
    });

    // Initialize Page
    loadUserProfile();
    loadEvents();
    renderEvents();
});
