
async function loadStudents() {
    try {
        const response = await fetch("Student-Performance-Analytics/Data/students.csv");
        const csvText = await response.text();

        const rows = csvText.trim().split(/\r?\n/);
        const students = rows.slice(1).map(row => {
            const [StudentID, Name, Department, Subject, Marks, Attendance] =
                row.split(",");

            return {
                StudentID,
                Name,
                Department,
                Subject,
                Marks: Number(Marks),
                Attendance: Number(Attendance)
            };
        });

        displayDashboard(students);
        displayTopStudents(students);
        document.getElementById("downloadReport")
    .addEventListener("click", function () {

        let csv = "ID,Name,Department,Subject,Marks,Attendance\n";

        students.forEach(s => {
            csv += `${s.StudentID},${s.Name},${s.Department},${s.Subject},${s.Marks},${s.Attendance}\n`;
        });

        const blob = new Blob([csv], { type: "text/csv" });

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "Student_Report.csv";
        link.click();

        URL.revokeObjectURL(link.href);
    });
    } catch (error) {
        console.error("Error loading CSV:", error);
        alert("Unable to load student data. Please check your CSV file.");
    }
}

function displayDashboard(students) {
    const total = students.length;

    const average = students.reduce(
        (sum, student) => sum + student.Marks, 0
    ) / total;

    const pass = students.filter(
        student => student.Marks >= 40
    ).length;

    const fail = total - pass;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("averageMarks").textContent = average.toFixed(1);
    document.getElementById("passStudents").textContent = pass;
    document.getElementById("failStudents").textContent = fail;

    const table = document.getElementById("studentTable");

    table.innerHTML = students.map(student => `
        <tr>
            <td>${student.StudentID}</td>
            <td>${student.Name}</td>
            <td>${student.Department}</td>
            <td>${student.Marks}</td>
            <td>${student.Attendance}%</td>
            <td>${student.Marks >= 40 ? "Pass" : "Fail"}</td>
        </tr>
    `).join("");

    const departments = [...new Set(
        students.map(student => student.Department)
    )];

    const avgMarks = departments.map(dept => {
        const list = students.filter(s => s.Department === dept);
        return list.reduce((sum, s) => sum + s.Marks, 0) / list.length;
    });

    new Chart(document.getElementById("marksChart"), {
        type: "bar",
        data: {
            labels: departments,
            datasets: [{
                label: "Average Marks",
                data: avgMarks,
                backgroundColor: ["#2563eb", "#60a5fa"]
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    new Chart(document.getElementById("attendanceChart"), {
        type: "bar",
        data: {
            labels: students.map(s => s.Name),
            datasets: [{
                label: "Attendance %",
                data: students.map(s => s.Attendance),
                backgroundColor: "#16a34a"
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

loadStudents();


function filterStudents() {
    const searchValue = document
        .getElementById("searchStudent")
        .value.toLowerCase();

    const departmentValue = document
        .getElementById("departmentFilter")
        .value;

    const rows = document.querySelectorAll("#studentTable tr");

    rows.forEach(row => {
        const name = row.cells[1].textContent.toLowerCase();
        const department = row.cells[2].textContent;

        const nameMatch = name.includes(searchValue);

        const departmentMatch =
            departmentValue === "All" ||
            department === departmentValue;

        row.style.display =
            nameMatch && departmentMatch ? "" : "none";
    });
}

document.getElementById("searchStudent")
    .addEventListener("input", filterStudents);

document.getElementById("departmentFilter")
    .addEventListener("change", filterStudents);


function displayTopStudents(students) {
    const topStudents = [...students]
        .sort((a, b) => Number(b.Marks) - Number(a.Marks))
        .slice(0, 3);

    const container = document.getElementById("topStudentsList");

    container.innerHTML = topStudents.map((student, index) => `
        <div class="top-card">
            <h3>${["🥇 1st Rank", "🥈 2nd Rank", "🥉 3rd Rank"][index]}</h3>
            <p><strong>${student.Name}</strong></p>
            <p>Department: ${student.Department}</p>
            <p>Marks: ${student.Marks}</p>
        </div>
    `).join("");
}

