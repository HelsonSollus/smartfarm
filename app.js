// =========================================================================
// 1. SUPABASE CONFIGURATION INITIALIZATION
// =========================================================================
const DB_URL = "https://tjipfdbxrxpdgmtzjvqa.supabase.co"; 
const DB_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqaXBmZGJ4cnhwZGdtdHpqdnFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5ODMxMzcsImV4cCI6MjA5ODU1OTEzN30.RaqTnLoMb4JJ4kLnnjQP87MfmNpLdML0TQtsDzlFN5Y";

const supabaseClient = window.supabase.createClient(DB_URL, DB_ANON_KEY);

// =========================================================================
// 2. CORE INITIALIZATION LIFECYCLE HOOKS
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
    console.log("SFDC Dashboard Core Engine Initialized.");
    
    if (document.getElementById("live-table-rows")) {
        fetchDashboardData();
        setInterval(fetchDashboardData, 10000);
        setInterval(simulateIncomingTelemetry, 15000);
    }
    
    if (document.getElementById("count-mature")) {
        enforcePageGuard();
        calculateDiagnosticsMatrix();
        setupDiagnosticInterface();
    }

    if (document.getElementById("auth-links-area")) {
        setTimeout(updateNavbarAuthStatus, 500);
    }
});

// =========================================================================
// 3. MAIN DASHBOARD DATA REPLICA LOGIC (index.html)
// =========================================================================
async function fetchDashboardData() {
    try {
        let { data: crop_telemetry, error } = await supabaseClient
            .from('crop_telemetry')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        let totalWeight = 0;
        let totalRevenue = 0;
        let tableHTML = "";

        crop_telemetry.forEach((row, index) => {
            totalWeight += parseFloat(row.weight_kg);
            totalRevenue += parseFloat(row.amount_myr);

            // CAPPED VISUALLY: Only render the top 6 entries into the DOM grid to perfectly align with the graph
            if (index < 6) {
                const statusClass = row.status.toUpperCase() === 'PAID' ? 'status-paid' : 'status-booking';
                const dateFormatted = new Date(row.created_at).toISOString().split('T')[0];

                tableHTML += `
                    <tr>
                        <td>${dateFormatted}</td>
                        <td class="text-weight">${parseFloat(row.weight_kg).toFixed(2)} kg</td>
                        <td class="text-amount">RM ${parseFloat(row.amount_myr).toFixed(2)}</td>
                        <td><span class="${statusClass}">${row.status.toUpperCase()}</span></td>
                    </tr>
                `;
            }
        });

        if (document.getElementById("total-production")) {
            document.getElementById("total-production").innerText = `${totalWeight.toFixed(2)} kg`;
        }
        if (document.getElementById("total-revenue")) {
            document.getElementById("total-revenue").innerText = `RM ${totalRevenue.toFixed(2)}`;
        }
        if (document.getElementById("live-table-rows")) {
            document.getElementById("live-table-rows").innerHTML = tableHTML;
        }

        const targetGoal = 1000.00;
        const progressPercent = Math.min((totalRevenue / targetGoal) * 100, 100);
        const progressBar = document.getElementById("revenue-progress");
        if (progressBar) {
            progressBar.style.width = `${progressPercent}%`;
            progressBar.innerText = `RM ${totalRevenue.toFixed(2)} / RM 1,000`;
        }

    } catch (err) {
        console.error("API Fetch Error: ", err.message);
    }
}

// =========================================================================
// 4. THE AUTOMATED DATA SIMULATOR (No Hardware Workaround)
// =========================================================================
async function simulateIncomingTelemetry() {
    console.log("Simulating new harvest telemetry packet...");
    const zones = ["Zone A - Hydroponic Chilli", "Zone B - Verti-Farm Mustard", "Zone C - Smart Lettuce"];
    const statuses = ["Paid", "Booking"];
    const conditions = ["Mature", "Immature", "Diseased"];

    const selectedZone = zones[Math.floor(Math.random() * zones.length)];
    const generatedWeight = (Math.random() * (2.5 - 0.1) + 0.1).toFixed(2);
    const calculatedAmount = (generatedWeight * 10.00).toFixed(2); 
    const selectedStatus = statuses[Math.floor(Math.random() * statuses.length)];
    const selectedCondition = conditions[Math.floor(Math.random() * conditions.length)];
    const generatedHealth = Math.floor(Math.random() * (100 - 40) + 40);

    try {
        const { error } = await supabaseClient
            .from('crop_telemetry')
            .insert([
                { 
                    crop_zone: selectedZone, 
                    weight_kg: generatedWeight, 
                    amount_myr: calculatedAmount, 
                    status: selectedStatus,
                    crop_condition: selectedCondition,
                    health_score: generatedHealth
                }
            ]);
        
        if (error) throw error;
        fetchDashboardData(); 
    } catch (err) {
        console.warn("Simulation write suspended: Check Supabase Credentials.", err.message);
    }
}

// =========================================================================
// 5. ADVANCED INNOVATIONS ENGINE (innovations.html)
// =========================================================================
async function calculateDiagnosticsMatrix() {
    try {
        let { data: crop_telemetry, error } = await supabaseClient.from('crop_telemetry').select('*');
        if (error) throw error;

        let matureCount = 0;
        let immatureCount = 0;
        let failedCount = 0;
        let totalWeight = 0;

        crop_telemetry.forEach(row => {
            totalWeight += parseFloat(row.weight_kg);
            if (row.crop_condition === 'Mature') matureCount++;
            else if (row.crop_condition === 'Immature') immatureCount++;
            else failedCount++;
        });

        if (document.getElementById("count-mature")) document.getElementById("count-mature").innerText = `${matureCount} Units`;
        if (document.getElementById("count-immature")) document.getElementById("count-immature").innerText = `${immatureCount} Units`;
        if (document.getElementById("count-failed")) document.getElementById("count-failed").innerText = `${failedCount} Units`;

        const calculatedCarbon = (totalWeight * 0.45).toFixed(4);
        if (document.getElementById("carbon-absorbed-val")) {
            document.getElementById("carbon-absorbed-val").innerText = `${calculatedCarbon} kg`;
        }

    } catch (err) {
        console.error("Error generating metrics matrix: ", err.message);
    }
}

function setupDiagnosticInterface() {
    const scanBtn = document.getElementById("scan-btn");
    const outputPanel = document.getElementById("scan-output");

    if (scanBtn) {
        scanBtn.addEventListener("click", () => {
            outputPanel.classList.remove("d-none");
            document.getElementById("scan-title").innerText = "Running Diagnostics Algorithm...";
            document.getElementById("scan-badge").className = "diag-badge bg-warning text-dark";
            document.getElementById("scan-badge").innerText = "Scanning";
            document.getElementById("scan-desc").innerText = "Analyzing plant canopy density and spectrophotometric leaf profiles via simulated cloud processing units...";

            setTimeout(() => {
                const healthScore = Math.floor(Math.random() * (100 - 55) + 55);
                document.getElementById("scan-title").innerText = "Analysis Complete";
                
                if (healthScore >= 90) {
                    document.getElementById("scan-badge").className = "diag-badge bg-success text-white";
                    document.getElementById("scan-badge").innerText = "Grade A - Optimal";
                    document.getElementById("scan-desc").innerText = `Crop health index verified at ${healthScore}%. Biomass structure shows robust tissue structural density. Ready for commercial market distribution.`;
                } else if (healthScore >= 70) {
                    document.getElementById("scan-badge").className = "diag-badge bg-warning text-dark";
                    document.getElementById("scan-badge").innerText = "Grade B - Standard";
                    document.getElementById("scan-desc").innerText = `Crop health index holding at ${healthScore}%. Moderate growth profile registered. Recommended for prompt processing channels.`;
                } else {
                    document.getElementById("scan-badge").className = "diag-badge bg-danger text-white";
                    document.getElementById("scan-badge").innerText = "Grade C - Quarantined";
                    document.getElementById("scan-desc").innerText = `Warning: Health Index flagged critically low at ${healthScore}%. Anomaly patterns indicate possible localized crop blight or nutrient deficiencies.`;
                }
                calculateDiagnosticsMatrix(); 
            }, 2000);
        });
    }
}

// =========================================================================
// 6. GATEKEEPER & AUTHORIZATION SECURITY GATEWAY
// =========================================================================
// Kept global naming to fix your onclick ReferenceError call
function guardAdminRoute(targetPage) {
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
        if (session && session.user) {
            window.location.href = targetPage;
        } else {
            window.location.href = "login.html";
        }
    }).catch(err => {
        console.error("Auth Guard Failure:", err);
        window.location.href = "login.html";
    });
}

function enforcePageGuard() {
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
        if (!session || !session.user) {
            window.location.href = "login.html";
        }
    });
}

const regForm = document.getElementById("register-form");
if (regForm) {
    regForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("reg-email").value;
        const password = document.getElementById("reg-password").value;
        const alertBox = document.getElementById("reg-alert");

        alertBox.classList.remove("d-none");
        alertBox.className = "alert alert-info";
        alertBox.innerText = "Processing registration request...";

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
        });

        if (error) {
            alertBox.className = "alert alert-danger";
            alertBox.innerText = `Registration Failed: ${error.message}`;
        } else {
            alertBox.className = "alert alert-success";
            alertBox.innerText = "Account generated successfully! Proceed to sign-in.";
            setTimeout(() => { window.location.href = "login.html"; }, 2000);
        }
    });
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;
        const alertBox = document.getElementById("login-alert");

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) {
            alertBox.classList.remove("d-none");
            alertBox.className = "alert alert-danger";
            alertBox.innerText = `Authentication Failed: ${error.message}`;
        } else {
            window.location.href = "index.html";
        }
    });
}

async function updateNavbarAuthStatus() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    const authArea = document.getElementById("auth-links-area");
    
    if (session && session.user && authArea) {
        authArea.innerHTML = `
            <span class="text-success bg-white px-2 py-1 rounded small fw-bold">ADMIN ACTIVE</span> &nbsp;&nbsp;|&nbsp;&nbsp;
            <a href="#" onclick="handleLogout()">LOG OUT</a>
        `;
    }
}

async function handleLogout() {
    await supabaseClient.auth.signOut();
    window.location.href = "index.html";
}