/**
 * Job Opportunities Portal - Javascript Logic
 * 
 * This script manages the state and dynamic content rendering of the portal:
 * 1. Dark Mode Theme Switching (persisted in LocalStorage)
 * 2. Mock API Fetching & Processing (with loading skeletons & error states)
 * 3. Search and Multi-parameter Filters
 * 4. Custom Pagination (showing 6 items per page)
 */

// ==========================================================================
// 1. State Configuration
// ==========================================================================
let rawJobs = [];       // Holds all jobs fetched from the API (parsed with custom fields)
let filteredJobs = [];  // Holds currently filtered jobs based on user searches/filters
let currentPage = 1;    // Active page index
const itemsPerPage = 6; // Number of job cards shown per page

// Sample pools of Indian Tech Companies, Locations, and Salaries
// These will be assigned dynamically based on job item indices
const sampleCompanies = [
    "Tata Consultancy Services (TCS)", "Infosys", "Wipro", "HDFC Bank",
    "Zoho Corporation", "Swiggy", "Zomato", "Flipkart",
    "Paytm", "Reliance Jio", "Razorpay", "Zepto"
];

const sampleLocations = [
    "Bengaluru, Karnataka", "Mumbai, Maharashtra", "Pune, Maharashtra", "Hyderabad, Telangana",
    "Gurgaon, Haryana", "Noida, Uttar Pradesh", "Chennai, Tamil Nadu", "Remote (India)"
];

const sampleSalaries = [
    "₹4.5 - ₹6.5 LPA", "₹8.0 - ₹12.0 LPA", "₹15.0 - ₹20.0 LPA", "₹25.0 - ₹35.0 LPA",
    "₹6.0 - ₹9.0 LPA", "₹12.0 - ₹16.0 LPA", "₹18.0 - ₹24.0 LPA", "₹30.0 - ₹45.0 LPA"
];

const sampleTitles = [
    "Frontend Web Developer", "Data Analyst", "Full Stack Developer", "Backend Systems Engineer",
    "UI/UX Designer", "Cloud DevOps Specialist", "Quality Assurance Engineer", "Android App Developer",
    "Machine Learning Engineer", "Cyber Security Specialist"
];

const sampleDescriptions = [
    "Collaborate with engineering teams to build high-performance, responsive web interfaces using HTML, CSS, and vanilla JS.",
    "Design complex data pipelines, build dashboards, and run analytics using SQL, Python, and statistical modeling.",
    "Develop and integrate end-to-end user features, APIs, database architectures, and secure payment integrations.",
    "Optimize server response times, manage databases, design APIs, and build scalable core systems.",
    "Conduct user research, design wireframes, user flows, and build interactive prototypes using modern UX methodologies.",
    "Configure CI/CD pipelines, manage containerization using Docker/Kubernetes, and scale AWS cloud infrastructures.",
    "Write automated test scripts, verify system compatibility across devices, and run quality assurance routines.",
    "Design and develop responsive native mobile applications for Android platforms with local caching schemas.",
    "Train deep learning models for classification, construct predictive models, and optimize inference performance.",
    "Implement firewalls, conduct penetration testing, scan codebases for vulnerabilities, and monitor server networks."
];

// Map corresponding post titles to realistic job tags (e.g., Tech Stack)
const sampleTags = [
    "Frontend", "Backend", "Fullstack", "DevOps", "Data Science", 
    "QA Engineering", "Mobile App", "UI/UX Design", "Product Management", "Cybersecurity"
];

// ==========================================================================
// 2. DOM Elements Selection
// ==========================================================================
const themeToggleBtn = document.getElementById("theme-toggle");
const jobsGrid = document.getElementById("jobs-grid");
const searchTitleInput = document.getElementById("search-title-input");
const filterCompanySelect = document.getElementById("filter-company");
const filterLocationSelect = document.getElementById("filter-location");
const clearFiltersBtn = document.getElementById("clear-filters-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageNumbers = document.getElementById("page-numbers");
const jobsCountText = document.getElementById("jobs-count");
const filterBadgeContainer = document.getElementById("filter-badge-container");

// ==========================================================================
// 3. Dark/Light Theme Switching Logic
// ==========================================================================

/**
 * Initializes the theme based on value saved in localStorage.
 * Defaults to light mode if no preference is found.
 */
function initTheme() {
    const savedTheme = localStorage.getItem("theme");
    
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        themeToggleBtn.setAttribute("aria-label", "Switch to Light Mode");
    } else {
        document.body.classList.remove("dark-mode");
        themeToggleBtn.setAttribute("aria-label", "Switch to Dark Mode");
    }
}

// Add click listener to dark mode switch button
themeToggleBtn.addEventListener("click", () => {
    // Toggle the dark-mode class on the body element
    document.body.classList.toggle("dark-mode");
    
    // Save current theme preference and update accessibility label
    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
        themeToggleBtn.setAttribute("aria-label", "Switch to Light Mode");
    } else {
        localStorage.setItem("theme", "light");
        themeToggleBtn.setAttribute("aria-label", "Switch to Dark Mode");
    }
});

// ==========================================================================
// 4. API Fetch & Processing Logic
// ==========================================================================

/**
 * Simulates loading state, then fetches job posts from typicode API.
 * Converts posts into rich job records with random but deterministic fields.
 */
async function fetchJobs() {
    // 1. Show skeleton screens before initiating loading call
    renderSkeletons();
    
    // Disable pagination elements during loading
    prevBtn.disabled = true;
    nextBtn.disabled = true;

    try {
        // Fetch posts from placeholder API (simulates full-blown job posts)
        const response = await fetch("https://jsonplaceholder.typicode.com/posts");
        
        if (!response.ok) {
            throw new Error(`HTTP Error Status: ${response.status}`);
        }
        
        const posts = await response.json();
        
        // 2. Map responses to jobs data structure, assigning mock details
        // We replace the API's Latin text with realistic English titles and descriptions
        rawJobs = posts.map(post => {
            // Assign company, location, salary, tag, title, and description based on post ID modulo
            const companyName = sampleCompanies[post.id % sampleCompanies.length];
            const locationName = sampleLocations[post.id % sampleLocations.length];
            const salaryRange = sampleSalaries[post.id % sampleSalaries.length];
            const techTag = sampleTags[post.id % sampleTags.length];
            const jobTitle = sampleTitles[post.id % sampleTitles.length];
            const jobDesc = sampleDescriptions[post.id % sampleDescriptions.length];

            return {
                id: post.id,
                title: jobTitle,
                company: companyName,
                location: locationName,
                salary: salaryRange,
                tag: techTag,
                description: jobDesc
            };
        });

        // Set initial filtered jobs to complete set
        filteredJobs = [...rawJobs];
        
        // 3. Populate dropdown elements based on unique companies & locations
        populateDropdowns();
        
        // 4. Render listings
        renderListings();

    } catch (error) {
        console.error("Failed to fetch jobs data:", error);
        renderError();
    }
}

/**
 * Renders pulsing animated cards to indicate data loading progress.
 */
function renderSkeletons() {
    jobsGrid.innerHTML = "";
    
    // Render 6 mockup cards matching the configured page items limit
    for (let i = 0; i < itemsPerPage; i++) {
        jobsGrid.innerHTML += `
            <div class="skeleton-card" aria-hidden="true">
                <div class="card-top">
                    <div class="skeleton-item skeleton-company"></div>
                    <div class="skeleton-item skeleton-title"></div>
                    <div class="skeleton-meta-row">
                        <div class="skeleton-item skeleton-location"></div>
                        <div class="skeleton-item skeleton-salary"></div>
                    </div>
                </div>
                <div>
                    <div class="skeleton-item skeleton-desc-line"></div>
                    <div class="skeleton-item skeleton-desc-line"></div>
                    <div class="skeleton-item skeleton-desc-line short"></div>
                </div>
                <div class="card-footer">
                    <div class="skeleton-item skeleton-footer-left"></div>
                    <div class="skeleton-item skeleton-footer-right"></div>
                </div>
            </div>
        `;
    }
}

/**
 * Displays user-friendly error UI when data loading fails.
 */
function renderError() {
    jobsGrid.innerHTML = `
        <div class="error-state" role="alert">
            <span class="error-icon" aria-hidden="true">⚠️</span>
            <h3 class="error-message">Unable to load jobs. Please try again later.</h3>
            <p class="error-subtitle">There was a problem retrieving data from our servers.</p>
            <button id="retry-btn" class="btn btn-secondary">Retry Loading</button>
        </div>
    `;
    
    // Add retry button functionality
    document.getElementById("retry-btn").addEventListener("click", fetchJobs);
}

// ==========================================================================
// 5. Data Display and Rendering Controls
// ==========================================================================

/**
 * Displays the current chunk of jobs on the grid based on pagination indexes.
 */
function renderListings() {
    jobsGrid.innerHTML = "";

    // If no jobs match search criteria, show empty illustration state
    if (filteredJobs.length === 0) {
        jobsGrid.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon" aria-hidden="true">🔍</span>
                <h3 class="empty-message">No Jobs Found</h3>
                <p class="empty-subtitle">We couldn't find any job opportunities matching your criteria. Try adjusting your filters.</p>
            </div>
        `;
        jobsCountText.textContent = "0 Jobs Found";
        updatePagination(0);
        return;
    }

    // Update job count header
    jobsCountText.textContent = `Showing ${filteredJobs.length} Job${filteredJobs.length > 1 ? 's' : ''}`;

    // Pagination bounds calculation
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    
    // Handle edge case if page gets out of bounds due to quick filters updates
    if (currentPage > totalPages) {
        currentPage = 1;
    }

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredJobs.length);
    const activePageJobs = filteredJobs.slice(startIndex, endIndex);

    // Dynamically insert HTML markup for each job card
    activePageJobs.forEach(job => {
        const card = document.createElement("article");
        card.className = "job-card";
        card.innerHTML = `
            <div class="card-top">
                <span class="job-company">${escapeHtml(job.company)}</span>
                <h3 class="job-title">${escapeHtml(job.title)}</h3>
                <div class="job-meta-row">
                    <div class="job-location">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span>${escapeHtml(job.location)}</span>
                    </div>
                    <div class="job-salary">
                        <!-- Indian Rupee Vector SVG Icon -->
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 3h12M6 8h12M6 3a6 6 0 0 1 6 6H6l9 9"></path>
                        </svg>
                        <span class="job-salary-amount">${escapeHtml(job.salary)}</span>
                    </div>
                </div>
            </div>
            
            <p class="job-description">${escapeHtml(job.description)}</p>
            
            <div class="card-footer">
                <span class="job-tag">${escapeHtml(job.tag)}</span>
                <button class="btn btn-primary btn-apply" onclick="applyToJob('${escapeHtml(job.title)}')">Apply Now</button>
            </div>
        `;
        jobsGrid.appendChild(card);
    });

    updatePagination(totalPages);
    renderActiveFilterBadges();
}

/**
 * Escapes raw strings for safe rendering inside the DOM (prevents XSS vulnerabilities).
 */
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
}

/**
 * Simulated Application handler to give instant user feedback
 */
function applyToJob(title) {
    alert(`Thank you for your interest! Your application for "${title}" has been submitted successfully.`);
}

// ==========================================================================
// 6. Search, Filter, and Badges Control Flow
// ==========================================================================

/**
 * Fills filtering select options with unique companies & locations.
 */
function populateDropdowns() {
    // Reset dropdown elements to default option
    filterCompanySelect.innerHTML = '<option value="">All Companies</option>';
    filterLocationSelect.innerHTML = '<option value="">All Locations</option>';

    // Collect distinct list of companies and locations
    const companies = [...new Set(rawJobs.map(j => j.company))].sort();
    const locations = [...new Set(rawJobs.map(j => j.location))].sort();

    companies.forEach(company => {
        const option = document.createElement("option");
        option.value = company;
        option.textContent = company;
        filterCompanySelect.appendChild(option);
    });

    locations.forEach(location => {
        const option = document.createElement("option");
        option.value = location;
        option.textContent = location;
        filterLocationSelect.appendChild(option);
    });
}

/**
 * Captures user input value and updates job dataset.
 */
function handleFilterChange() {
    const searchText = searchTitleInput.value.toLowerCase().trim();
    const selectedCompany = filterCompanySelect.value;
    const selectedLocation = filterLocationSelect.value;

    // Filter array checking each condition
    filteredJobs = rawJobs.filter(job => {
        const matchesTitle = job.title.toLowerCase().includes(searchText) || 
                             job.description.toLowerCase().includes(searchText);
        const matchesCompany = !selectedCompany || job.company === selectedCompany;
        const matchesLocation = !selectedLocation || job.location === selectedLocation;

        return matchesTitle && matchesCompany && matchesLocation;
    });

    // Reset pagination to first page whenever filter changes
    currentPage = 1;
    renderListings();
}

/**
 * Creates visual indicators for active search keywords or filter settings.
 */
function renderActiveFilterBadges() {
    filterBadgeContainer.innerHTML = "";

    const selectedCompany = filterCompanySelect.value;
    const selectedLocation = filterLocationSelect.value;

    if (selectedCompany) {
        createBadge(selectedCompany, () => {
            filterCompanySelect.value = "";
            handleFilterChange();
        });
    }

    if (selectedLocation) {
        createBadge(selectedLocation, () => {
            filterLocationSelect.value = "";
            handleFilterChange();
        });
    }
}

/**
 * Helper to build custom filter badges with remove action.
 */
function createBadge(text, onRemove) {
    const badge = document.createElement("span");
    badge.className = "filter-badge";
    badge.innerHTML = `
        <span>${escapeHtml(text)}</span>
        <button aria-label="Remove filter ${escapeHtml(text)}">&times;</button>
    `;
    badge.querySelector("button").addEventListener("click", onRemove);
    filterBadgeContainer.appendChild(badge);
}

/**
 * Reverts all filters back to default.
 */
function resetAllFilters() {
    searchTitleInput.value = "";
    filterCompanySelect.value = "";
    filterLocationSelect.value = "";
    
    // Reset data source
    filteredJobs = [...rawJobs];
    currentPage = 1;
    renderListings();
}

// Bind search and filter events
searchTitleInput.addEventListener("input", handleFilterChange);
filterCompanySelect.addEventListener("change", handleFilterChange);
filterLocationSelect.addEventListener("change", handleFilterChange);
clearFiltersBtn.addEventListener("click", resetAllFilters);

// ==========================================================================
// 7. Pagination Navigation Logic
// ==========================================================================

/**
 * Updates UI and states of pagination components.
 */
function updatePagination(totalPages) {
    pageNumbers.textContent = `Page ${currentPage} of ${totalPages || 1}`;

    // Enable/disable page change buttons appropriately
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages || totalPages === 0;
}

// Previous Page Event handler
prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        renderListings();
        scrollToListings();
    }
});

// Next Page Event handler
nextBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderListings();
        scrollToListings();
    }
});

/**
 * Helper utility to scroll page smoothly to listing view on pagination clicks
 */
function scrollToListings() {
    const searchSectionElement = document.querySelector(".search-section");
    if (searchSectionElement) {
        // Scrolls down to where the listings start
        const offset = searchSectionElement.offsetTop + searchSectionElement.offsetHeight + 10;
        window.scrollTo({
            top: offset,
            behavior: "smooth"
        });
    }
}

// ==========================================================================
// 8. Initialization Lifecycle
// ==========================================================================

// Run theme configuration immediately on file load to prevent light flashes
initTheme();

// Fetch jobs once full DOM is mounted
document.addEventListener("DOMContentLoaded", () => {
    fetchJobs();
});
