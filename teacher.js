
const $ = id => document.getElementById(id);

const read = (key, fallback = []) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

const session = read("cciSession", null);

if (!session || session.role?.toLowerCase() !== "teacher") {
  $("loginWarning").hidden = false;
} else {
  $("teacherContent").hidden = false;
  startTeacherDashboard();
}

function startTeacherDashboard() {
  const email = session.email.toLowerCase();

  const teachers = read("cciTeachers");
  const teacher = teachers.find(t => t.email?.toLowerCase() === email);

  const allAssignments = read("cciTeacherAssignments");
  const teacherRecord = allAssignments.find(
    t => t.email?.toLowerCase() === email
  );

  const assignments = teacherRecord?.assignments || [];
  const students = read("cciStudents");

  const assignedClasses = [...new Set(assignments.map(a => String(a.class)))];

  const myStudents = students.filter(s =>
    assignedClasses.includes(String(s.class))
  );

  const myClass = cls => assignments.filter(
    a => String(a.class) === String(cls)
  );

  const isAssigned = (cls, subject) => assignments.some(a =>
    String(a.class) === String(cls) &&
    (!subject || a.subject === subject)
  );

  const classOptions = () => assignedClasses.map(c =>
    `<option value="${c}">Class ${c}</option>`
  ).join("");

  const subjectsFor = cls => [...new Set(
    assignments
      .filter(a => String(a.class) === String(cls))
      .map(a => a.subject)
  )];

  function fillClassSelect(id) {
    $(id).innerHTML = `<option value="">Select Class</option>` + classOptions();
  }

  function fillSubjectSelect(classId, subjectId) {
    const cls = $(classId).value;
    const subjects = subjectsFor(cls);
    $(subjectId).innerHTML =
      `<option value="">Select Subject</option>` +
      subjects.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("");
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function showMessage(id, message) {
    $(id).textContent = message;
  }

  $("teacherEmail").textContent = email;
  $("teacherName").textContent = teacher?.name || teacherRecord?.name || "Teacher";

  // Navigation
  document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));

      button.classList.add("active");
      $(button.dataset.page).classList.add("active");
      $("pageTitle").textContent = button.textContent.trim();

      $("sidebar").classList.remove("open");
      renderAll();
    });
  });

  $("menuToggle").addEventListener("click", () =>
    $("sidebar").classList.toggle("open")
  );

  $("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("cciSession");
    window.location.href = "login.html";
  });

  // Fill class dropdowns
  [
    "attendanceClass", "materialClass", "homeworkClass",
    "marksClass", "announcementClass", "testClass"
  ].forEach(fillClassSelect);

  // Update subjects when class changes
  [
    ["materialClass", "materialSubject"],
    ["homeworkClass", "homeworkSubject"],
    ["testClass", "testSubject"]
  ].forEach(([classId, subjectId]) => {
    $(classId).addEventListener("change", () =>
      fillSubjectSelect(classId, subjectId)
    );
  });

  $("marksClass").addEventListener("change", fillMarksStudents);
  $("attendanceClass").addEventListener("change", renderAttendanceStudents);

  function fillMarksStudents() {
    const cls = $("marksClass").value;
    $("marksStudent").innerHTML =
      `<option value="">Select Student</option>` +
      myStudents.filter(s => String(s.class) === cls)
        .map(s => `<option value="${escapeHTML(s.studentId || s.id)}">${escapeHTML(s.name)} (${escapeHTML(s.studentId || s.id)})</option>`)
        .join("");
  }

  // Overview
  function renderOverview() {
    const materialCount = read("cciMaterials").filter(x => x.teacherEmail === email).length;
    const homeworkCount = read("cciHomework").filter(x => x.teacherEmail === email).length;

    $("classCount").textContent = assignedClasses.length;
    $("studentCount").textContent = myStudents.length;
    $("materialCount").textContent = materialCount;
    $("homeworkCount").textContent = homeworkCount;

    $("assignedList").innerHTML = assignments.length
      ? assignments.map(a => `
        <div class="card">
          <h3>Class ${escapeHTML(a.class)}</h3>
          <p>Subject: ${escapeHTML(a.subject)}</p>
        </div>`).join("")
      : `<p class="empty">No classes assigned by Admin yet.</p>`;
  }

  // My classes
  function renderClasses() {
    $("classStudentList").innerHTML = assignedClasses.map(cls => {
      const list = myStudents.filter(s => String(s.class) === cls);
      return `
        <div class="data-card">
          <h3>Class ${escapeHTML(cls)}</h3>
          <p>Subjects: ${subjectsFor(cls).map(escapeHTML).join(", ")}</p>
          <table>
            <tr><th>Student ID</th><th>Name</th><th>Email</th></tr>
            ${list.map(s => `
              <tr>
                <td>${escapeHTML(s.studentId || s.id)}</td>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.email || "-")}</td>
              </tr>`).join("")}
          </table>
        </div>`;
    }).join("") || `<p class="empty">No assigned classes found.</p>`;
  }

  // Attendance
  function renderAttendanceStudents() {
    const cls = $("attendanceClass").value;
    const list = myStudents.filter(s => String(s.class) === cls);

    $("attendanceStudents").innerHTML = list.length
      ? list.map(s => `
        <div class="attendance-row">
          <input type="checkbox" class="present-check"
            value="${escapeHTML(s.studentId || s.id)}" checked>
          <span>${escapeHTML(s.name)} (${escapeHTML(s.studentId || s.id)})</span>
        </div>`).join("")
      : `<p class="empty">No students in this class.</p>`;
  }

  $("attendanceDate").value = new Date().toISOString().slice(0, 10);

  $("attendanceForm").addEventListener("submit", e => {
    e.preventDefault();

    const cls = $("attendanceClass").value;
    const date = $("attendanceDate").value;

    if (!cls || !date || !isAssigned(cls)) {
      showMessage("attendanceMessage", "Please select an assigned class and date.");
      return;
    }

    const list = myStudents.filter(s => String(s.class) === cls);
    const presentIds = [...document.querySelectorAll(".present-check:checked")]
      .map(input => input.value);

    const records = read("cciAttendance");
    list.forEach(s => {
      const id = String(s.studentId || s.id);
      const record = {
        studentId: id,
        studentName: s.name,
        class: cls,
        date,
        status: presentIds.includes(id) ? "Present" : "Absent",
        teacherEmail: email
      };

      const index = records.findIndex(r =>
        String(r.studentId) === id && r.date === date
      );

      if (index >= 0) records[index] = record;
      else records.push(record);
    });

    save("cciAttendance", records);
    showMessage("attendanceMessage", "Attendance saved successfully!");
  });

  // Study materials
  function renderMaterials() {
    const list = read("cciMaterials").filter(x => x.teacherEmail === email);
    $("materialsList").innerHTML = list.map(m => `
      <div class="data-card">
        <h3>${escapeHTML(m.title)}</h3>
        <p>Class ${escapeHTML(m.class)} | ${escapeHTML(m.subject)}</p>
        <p>${escapeHTML(m.fileName)}</p>
        ${m.fileData ? `<a href="${m.fileData}" download="${escapeHTML(m.fileName)}">Download file</a>` : ""}
      </div>`).join("") || `<p class="empty">No study material uploaded yet.</p>`;
  }

  $("materialForm").addEventListener("submit", e => {
    e.preventDefault();

    const cls = $("materialClass").value;
    const subject = $("materialSubject").value;
    const file = $("materialFile").files[0];

    if (!isAssigned(cls, subject) || !file) {
      showMessage("materialMessage", "Select your assigned class, subject and a file.");
      return;
    }

    if (file.size > 1024 * 1024) {
      showMessage("materialMessage", "Demo version: please use a file smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const list = read("cciMaterials");
      list.push({
        id: Date.now(),
        title: $("materialTitle").value.trim(),
        class: cls,
        subject,
        fileName: file.name,
        fileData: reader.result,
        teacherEmail: email,
        uploadedAt: new Date().toISOString()
      });
      save("cciMaterials", list);
      $("materialForm").reset();
      renderAll();
      showMessage("materialMessage", "Material uploaded successfully!");
    };
    reader.readAsDataURL(file);
  });

  // Homework
  function renderHomework() {
    const list = read("cciHomework").filter(x => x.teacherEmail === email);
    $("homeworkList").innerHTML = list.map(h => `
      <div class="data-card">
        <h3>${escapeHTML(h.title)}</h3>
        <p>Class ${escapeHTML(h.class)} | ${escapeHTML(h.subject)}</p>
        <p>${escapeHTML(h.instructions)}</p>
        <p>Due: ${escapeHTML(h.dueDate)}</p>
      </div>`).join("") || `<p class="empty">No homework assigned yet.</p>`;
  }

  $("homeworkForm").addEventListener("submit", e => {
    e.preventDefault();

    const cls = $("homeworkClass").value;
    const subject = $("homeworkSubject").value;

    if (!isAssigned(cls, subject)) {
      showMessage("homeworkMessage", "This class or subject is not assigned to you.");
      return;
    }

    const list = read("cciHomework");
    list.push({
      id: Date.now(),
      class: cls,
      subject,
      title: $("homeworkTitle").value.trim(),
      instructions: $("homeworkText").value.trim(),
      dueDate: $("homeworkDue").value,
      teacherEmail: email,
      createdAt: new Date().toISOString()
    });

    save("cciHomework", list);
    $("homeworkForm").reset();
    renderAll();
    showMessage("homeworkMessage", "Homework assigned successfully!");
  });

  // Marks
  function renderMarks() {
    const list = read("cciOfflineTestResults").filter(x => x.teacherEmail === email);
    $("marksList").innerHTML = list.map(m => `
      <div class="data-card">
        <p><b>${escapeHTML(m.studentName)}</b> | Class ${escapeHTML(m.class)}</p>
        <p>${escapeHTML(m.testName)}: ${escapeHTML(m.obtainedMarks)} / ${escapeHTML(m.maxMarks)}</p>
      </div>`).join("") || `<p class="empty">No marks entered yet.</p>`;
  }

  $("marksForm").addEventListener("submit", e => {
    e.preventDefault();

    const cls = $("marksClass").value;
    const studentId = $("marksStudent").value;
    const max = Number($("maxMarks").value);
    const obtained = Number($("obtainedMarks").value);
    const student = myStudents.find(s =>
      String(s.studentId || s.id) === studentId
    );

    if (!student || !isAssigned(cls) || max <= 0 || obtained < 0 || obtained > max) {
      showMessage("marksMessage", "Please check student and marks.");
      return;
    }

    const list = read("cciOfflineTestResults");
    list.push({
      id: Date.now(),
      studentId,
      studentName: student.name,
      class: cls,
      testName: $("marksTest").value.trim(),
      maxMarks: max,
      obtainedMarks: obtained,
      teacherEmail: email,
      date: new Date().toISOString().slice(0, 10)
    });

    save("cciOfflineTestResults", list);
    $("marksForm").reset();
    renderAll();
    showMessage("marksMessage", "Marks saved successfully!");
  });

  // Announcements
  function renderAnnouncements() {
    const list = read("cciAnnouncements").filter(x =>
      x.teacherEmail === email
    );

    $("announcementList").innerHTML = list.map(a => `
      <div class="data-card">
        <h3>${escapeHTML(a.title)}</h3>
        <p>Class ${escapeHTML(a.class)}</p>
        <p>${escapeHTML(a.message)}</p>
      </div>`).join("") || `<p class="empty">No announcements yet.</p>`;
  }

  $("announcementForm").addEventListener("submit", e => {
    e.preventDefault();

    const cls = $("announcementClass").value;
    if (!isAssigned(cls)) {
      showMessage("announcementMessage", "Select one of your assigned classes.");
      return;
    }

    const list = read("cciAnnouncements");
    list.push({
      id: Date.now(),
      title: $("announcementTitle").value.trim(),
      message: $("announcementText").value.trim(),
      class: cls,
      audience: "class",
      teacherEmail: email,
      date: new Date().toISOString()
    });

    save("cciAnnouncements", list);
    $("announcementForm").reset();
    renderAll();
    showMessage("announcementMessage", "Announcement published!");
  });

  // Student doubts
  function renderDoubts() {
    const list = read("cciStudentDoubts").filter(d =>
      assignedClasses.includes(String(d.class)) &&
      (!d.teacherEmail || d.teacherEmail === email)
    );

    $("doubtsList").innerHTML = list.map(d => `
      <div class="data-card">
        <h3>${escapeHTML(d.studentName || "Student")}</h3>
        <p>Class ${escapeHTML(d.class)} | ${escapeHTML(d.subject || "")}</p>
        <p>${escapeHTML(d.question || d.doubt || d.message || "")}</p>
      </div>`).join("") || `<p class="empty">No student doubts available.</p>`;
  }

  // Scheduled tests
  function renderTests() {
    const list = read("cciScheduledTests").filter(t => t.teacherEmail === email);
    $("testsList").innerHTML = list.map(t => `
      <div class="data-card">
        <h3>${escapeHTML(t.title)}</h3>
        <p>Class ${escapeHTML(t.class)} | ${escapeHTML(t.subject)}</p>
        <p>Date: ${escapeHTML(t.date)} | Marks: ${escapeHTML(t.totalMarks)}</p>
      </div>`).join("") || `<p class="empty">No tests scheduled yet.</p>`;
  }

  $("testForm").addEventListener("submit", e => {
    e.preventDefault();

    const cls = $("testClass").value;
    const subject = $("testSubject").value;

    if (!isAssigned(cls, subject)) {
      showMessage("testMessage", "Select your assigned class and subject.");
      return;
    }

    const list = read("cciScheduledTests");
    list.push({
      id: Date.now(),
      class: cls,
      subject,
      title: $("testTitle").value.trim(),
      date: $("testDate").value,
      totalMarks: Number($("testTotal").value),
      teacherEmail: email
    });

    save("cciScheduledTests", list);
    $("testForm").reset();
    renderAll();
    showMessage("testMessage", "Test scheduled successfully!");
  });

  // Timetable
  function renderTimetable() {
    const list = read("cciTeacherTimetable").filter(t =>
      t.teacherEmail === email
    );

    $("timetableList").innerHTML = list.map(t => `
      <div class="data-card">
        <h3>${escapeHTML(t.day || "")}</h3>
        <p>Class ${escapeHTML(t.class)} | ${escapeHTML(t.subject)}</p>
        <p>${escapeHTML(t.startTime || t.start || "")} - ${escapeHTML(t.endTime || t.end || "")}</p>
        <p>Room: ${escapeHTML(t.room || "-")}</p>
      </div>`).join("") || `<p class="empty">Timetable has not been added by Admin yet.</p>`;
  }

  function renderAll() {
    renderOverview();
    renderClasses();
    renderMaterials();
    renderHomework();
    renderMarks();
    renderAnnouncements();
    renderDoubts();
    renderTests();
    renderTimetable();
  }

  renderAttendanceStudents();
  renderAll();
}