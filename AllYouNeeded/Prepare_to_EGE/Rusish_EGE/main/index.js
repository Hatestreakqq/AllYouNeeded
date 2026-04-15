// Простая функция для поиска и фильтрации
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const filterBtns = document.querySelectorAll('.filter-btn');
    let currentFilter = 'all';
    
    // Функция фильтрации
    function filterTasks() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const cards = document.querySelectorAll('.task-card');
        
        cards.forEach(card => {
            const taskNumber = card.querySelector('.task-number').textContent;
            const taskName = card.querySelector('.task-name').textContent.toLowerCase();
            const taskType = card.dataset.type;
            
            // Поиск
            let matchesSearch = true;
            if (searchTerm) {
                matchesSearch = taskNumber.includes(searchTerm) || 
                                taskName.includes(searchTerm) ||
                                (taskNumber + ' ' + taskName).includes(searchTerm);
            }
            
            // Фильтр по типу
            let matchesFilter = true;
            if (currentFilter === 'single') {
                matchesFilter = taskType === 'single';
            } else if (currentFilter === 'group') {
                matchesFilter = taskType === 'group';
            }
            
            if (matchesSearch && matchesFilter) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    }
    
    // Поиск при вводе
    searchInput.addEventListener('input', filterTasks);
    
    // Фильтры
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterTasks();
        });
    });
});