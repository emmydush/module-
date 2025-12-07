// Dashboard JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Update date and time
    function updateDateTime() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        const dateTimeString = now.toLocaleDateString('en-US', options);
        document.getElementById('currentDateTime').textContent = dateTimeString;
    }
    
    // Initial update
    updateDateTime();
    
    // Update every second
    setInterval(updateDateTime, 1000);
    
    // Initialize charts
    initCharts();
    
    // Sidebar menu active state
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Add animation effect
            this.classList.add('clicked');
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 300);
        });
    });
    
    // Menu toggle functionality
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
        
        // Change icon based on state
        const icon = this.querySelector('i');
        if (sidebar.classList.contains('collapsed')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    // Add hover effects to menu items
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.classList.add('hovered');
        });
        
        item.addEventListener('mouseleave', function() {
            this.classList.remove('hovered');
        });
    });
});

function initCharts() {
    // Bar Chart - Fast vs Slow Moving Products
    const barCtx = document.getElementById('barChart').getContext('2d');
    const barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Electronics', 'Clothing', 'Groceries', 'Furniture', 'Books', 'Toys'],
            datasets: [{
                label: 'Fast Moving',
                data: [65, 59, 80, 81, 56, 55],
                backgroundColor: 'rgba(0, 232, 255, 0.7)',
                borderColor: 'rgba(0, 232, 255, 1)',
                borderWidth: 1
            }, {
                label: 'Slow Moving',
                data: [28, 48, 40, 19, 86, 27],
                backgroundColor: 'rgba(0, 123, 255, 0.7)',
                borderColor: 'rgba(0, 123, 255, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ccd6f6'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(136, 146, 176, 0.2)'
                    },
                    ticks: {
                        color: '#8892b0'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(136, 146, 176, 0.2)'
                    },
                    ticks: {
                        color: '#8892b0'
                    }
                }
            }
        }
    });
    
    // Donut Chart - Category-wise Stock Distribution
    const donutCtx = document.getElementById('donutChart').getContext('2d');
    const donutChart = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
            labels: ['Electronics', 'Clothing', 'Groceries', 'Furniture', 'Books', 'Toys'],
            datasets: [{
                data: [30, 25, 20, 10, 10, 5],
                backgroundColor: [
                    'rgba(0, 232, 255, 0.7)',
                    'rgba(0, 123, 255, 0.7)',
                    'rgba(0, 200, 255, 0.7)',
                    'rgba(0, 150, 255, 0.7)',
                    'rgba(0, 180, 255, 0.7)',
                    'rgba(0, 100, 255, 0.7)'
                ],
                borderColor: [
                    'rgba(0, 232, 255, 1)',
                    'rgba(0, 123, 255, 1)',
                    'rgba(0, 200, 255, 1)',
                    'rgba(0, 150, 255, 1)',
                    'rgba(0, 180, 255, 1)',
                    'rgba(0, 100, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#ccd6f6',
                        padding: 15
                    }
                }
            }
        }
    });
}

// Toggle sidebar on mobile
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}