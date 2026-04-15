// Фильтрация и поиск заданий ЕГЭ по математике
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const filterBtns = document.querySelectorAll('.filter-btn');
    let currentFilter = 'all';
    
    // Дебаунс для оптимизации поиска
    function debounce(func, delay) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, delay);
        };
    }
    
    // Функция фильтрации
    function filterTasks() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const cards = document.querySelectorAll('.task-card');
        
        cards.forEach((card, index) => {
            const taskNumber = card.querySelector('.task-number').textContent;
            const taskName = card.querySelector('.task-name').textContent.toLowerCase();
            const taskType = card.dataset.type;
            
            // Поиск по номеру, названию и комбинации
            let matchesSearch = true;
            if (searchTerm) {
                const combined = `${taskNumber} ${taskName}`;
                matchesSearch = combined.includes(searchTerm);
            }
            
            // Фильтр по типу
            let matchesFilter = true;
            if (currentFilter === 'single') {
                matchesFilter = taskType === 'single';
            } else if (currentFilter === 'group') {
                matchesFilter = taskType === 'group';
            }
            
            // Анимация появления/исчезновения
            if (matchesSearch && matchesFilter) {
                card.style.display = 'flex';
                card.style.animation = 'fadeIn 0.3s ease-out forwards';
                card.style.animationDelay = `${index * 0.03}s`;
            } else {
                card.style.display = 'none';
            }
        });
        
        // Сообщение, если ничего не найдено
        const visibleCards = document.querySelectorAll('.task-card[style*="display: flex"]');
        let noResults = document.getElementById('noResults');
        
        if (visibleCards.length === 0 && searchTerm) {
            if (!noResults) {
                noResults = document.createElement('div');
                noResults.id = 'noResults';
                noResults.className = 'info-banner';
                noResults.innerHTML = '<p><span class="emoji">🔍</span> Ничего не найдено по запросу "' + searchTerm + '"</p>';
                document.querySelector('.tasks-grid:last-of-type').after(noResults);
            }
        } else if (noResults) {
            noResults.remove();
        }
    }
    
    // Поиск с дебаунсом
    const debouncedFilter = debounce(filterTasks, 300);
    searchInput.addEventListener('input', debouncedFilter);
    
    // Фильтры
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterTasks();
        });
        
        // Доступность: активация по клавише
        btn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
    
    // Сброс фильтра при очистке поиска
    searchInput.addEventListener('search', function() {
        if (!this.value) {
            currentFilter = 'all';
            filterBtns.forEach(b => b.classList.remove('active'));
            filterBtns[0].classList.add('active');
            filterTasks();
        }
    });
    
    // Поддержка клавиатуры для карточек
    document.querySelectorAll('.task-card').forEach(card => {
        card.setAttribute('tabindex', '0');
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
});