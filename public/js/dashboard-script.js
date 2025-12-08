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
    
    // Enhanced sidebar menu navigation
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // Add visual feedback immediately
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Add animation effect
            this.classList.add('clicked');
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 300);
            
            // Add smooth transition effect
            document.body.classList.add('page-transition');
            
            // Show loading indicator
            const loader = document.createElement('div');
            loader.id = 'page-loader';
            loader.innerHTML = `
                <div class="loader-container">
                    <div class="spinner"></div>
                    <p>Loading...</p>
                </div>
            `;
            document.body.appendChild(loader);
            
            // Scroll to top smoothly
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            
            setTimeout(() => {
                document.body.classList.remove('page-transition');
                const loaderElement = document.getElementById('page-loader');
                if (loaderElement) {
                    loaderElement.remove();
                }
            }, 500);
        });
    });
    
    // Menu toggle functionality
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            // Check if we're on mobile
            if (window.innerWidth <= 768) {
                // For mobile, toggle the 'active' class
                sidebar.classList.toggle('active');
                
                // Change icon based on state
                const icon = this.querySelector('i');
                if (icon) {
                    if (sidebar.classList.contains('active')) {
                        icon.classList.remove('fa-bars');
                        icon.classList.add('fa-times');
                    } else {
                        icon.classList.remove('fa-times');
                        icon.classList.add('fa-bars');
                    }
                }
            } else {
                // For desktop, toggle the 'collapsed' class
                sidebar.classList.toggle('collapsed');
                
                // Change icon based on state
                const icon = this.querySelector('i');
                if (icon) {
                    if (sidebar.classList.contains('collapsed')) {
                        icon.classList.remove('fa-bars');
                        icon.classList.add('fa-times');
                    } else {
                        icon.classList.remove('fa-times');
                        icon.classList.add('fa-bars');
                    }
                }
            }
        });
    }
    
    // Ensure the sidebar toggle is always visible and functional
    document.addEventListener('DOMContentLoaded', function() {
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.style.display = 'flex';
            menuToggle.style.visibility = 'visible';
        }
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        if (window.innerWidth <= 768) {
            const sidebar = document.querySelector('.sidebar');
            const menuToggle = document.getElementById('menuToggle');
            
            // Check if click is outside sidebar and not on menu toggle
            if (sidebar && sidebar.classList.contains('active') && 
                !sidebar.contains(event.target) && 
                menuToggle !== event.target &&
                !menuToggle.contains(event.target)) {
                sidebar.classList.remove('active');
                
                // Reset menu toggle icon
                const icon = menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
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
    
    // Handle window resize
    window.addEventListener('resize', function() {
        const sidebar = document.querySelector('.sidebar');
        const menuToggle = document.getElementById('menuToggle');
        
        if (window.innerWidth > 768) {
            // On desktop, remove mobile active class
            if (sidebar) {
                sidebar.classList.remove('active');
            }
            
            // Reset menu toggle icon
            if (menuToggle) {
                const icon = menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        }
    });
});

function initCharts() {
    // Use real data if available, otherwise fallback to mock data
    const hasRealData = typeof window.dashboardData !== 'undefined';
    
    // Sales Performance Chart
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    const salesLabels = hasRealData ? window.dashboardData.salesData.labels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const salesData = hasRealData ? window.dashboardData.salesData.data : [1200, 1900, 1500, 2500, 2000, 3000, 2800];
    
    const salesChart = new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: salesLabels,
            datasets: [{
                label: 'Sales ($)',
                data: salesData,
                borderColor: 'rgba(0, 232, 255, 1)',
                backgroundColor: 'rgba(0, 232, 255, 0.2)',
                borderWidth: 3,
                pointBackgroundColor: 'rgba(0, 232, 255, 1)',
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.3,
                fill: true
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
                        color: '#8892b0',
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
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
    
    // Inventory Distribution Chart
    const inventoryCtx = document.getElementById('inventoryChart').getContext('2d');
    const inventoryLabels = hasRealData ? window.dashboardData.inventoryData.labels : ['Electronics', 'Clothing', 'Groceries', 'Furniture', 'Books'];
    const inventoryData = hasRealData ? window.dashboardData.inventoryData.data : [30, 25, 20, 15, 10];
    
    const inventoryChart = new Chart(inventoryCtx, {
        type: 'doughnut',
        data: {
            labels: inventoryLabels,
            datasets: [{
                data: inventoryData,
                backgroundColor: [
                    'rgba(0, 232, 255, 0.7)',
                    'rgba(0, 123, 255, 0.7)',
                    'rgba(0, 200, 255, 0.7)',
                    'rgba(0, 150, 255, 0.7)',
                    'rgba(0, 180, 255, 0.7)'
                ],
                borderColor: [
                    'rgba(0, 232, 255, 1)',
                    'rgba(0, 123, 255, 1)',
                    'rgba(0, 200, 255, 1)',
                    'rgba(0, 150, 255, 1)',
                    'rgba(0, 180, 255, 1)'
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
    
    // Top Selling Products Chart
    const topProductsCtx = document.getElementById('topProductsChart').getContext('2d');
    const topProductsLabels = hasRealData ? window.dashboardData.topProducts.labels : ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'];
    const topProductsData = hasRealData ? window.dashboardData.topProducts.data : [120, 95, 80, 70, 60];
    
    const topProductsChart = new Chart(topProductsCtx, {
        type: 'bar',
        data: {
            labels: topProductsLabels,
            datasets: [{
                label: 'Units Sold',
                data: topProductsData,
                backgroundColor: 'rgba(0, 232, 255, 0.7)',
                borderColor: 'rgba(0, 232, 255, 1)',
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
    
    // Customer Acquisition Chart (mock data for now)
    const customerCtx = document.getElementById('customerChart').getContext('2d');
    const customerChart = new Chart(customerCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'New Customers',
                data: [12, 19, 15, 25, 20, 30],
                borderColor: 'rgba(0, 232, 255, 1)',
                backgroundColor: 'rgba(0, 232, 255, 0.2)',
                borderWidth: 3,
                pointBackgroundColor: 'rgba(0, 232, 255, 1)',
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.3,
                fill: true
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
}

// Toggle sidebar on mobile
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const menuToggle = document.getElementById('menuToggle');
    
    if (sidebar && menuToggle) {
        // Check if we're on mobile
        if (window.innerWidth <= 768) {
            // For mobile, toggle the 'active' class
            sidebar.classList.toggle('active');
            
            // Change icon based on state
            const icon = menuToggle.querySelector('i');
            if (icon) {
                if (sidebar.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        } else {
            // For desktop, toggle the 'collapsed' class
            sidebar.classList.toggle('collapsed');
            
            // Change icon based on state
            const icon = menuToggle.querySelector('i');
            if (icon) {
                if (sidebar.classList.contains('collapsed')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        }
    }
}