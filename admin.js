
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };

  const save = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  const money = value => "₹" + Number(value || 0).toLocaleString("en-IN");

  const session = read("cciSession", null);

  if (!session || String(session.role).toLowerCase() !== "admin") {
    $("adminContent").hidden = true;
    $("loginWarning").hidden = false;
    return;
  }

  $("adminEmail").textContent = session.email || "Admin";

  const defaultSubjects = {
    "6":["Mathematics","Science","English","Hindi","Social Science"],
    "7":["Mathematics","Science","English","Hindi","Social Science"],
    "8":["Mathematics","Science","English","Hindi","Social Science"],
    "9":["Mathematics","Science","English","Hindi","Social Science"],
    "10":["Mathematics","Science","English","Hindi","Social Science"],
    "11":["Physics","Chemistry","Mathematics","Biology","English"],
    "12":["Physics","Chemistry","Mathematics","Biology","English"]
  };

  if (!localStorage.getItem("cciClassSubjects")) {
    save("cciClassSubjects", defaultSubjects);
  }

  if (!localStorage.getItem("cciTeacherAssignments")) {
    save("cciTeacherAssignments", [
      {email:"science6@cci.demo",name:"Science Teacher",assignments:[{class:"6",subject:"Science"},{class:"7",subject:"Science"}]},
      {email:"math6@cci.demo",name:"Maths Teacher",assignments:[{class:"6",subject:"Mathematics"}]},
      {email:"math7@cci.demo",name:"Maths Teacher",assignments:[{class:"7",subject:"Mathematics"}]},
      {email:"physics12@cci.demo",name:"Physics Teacher",assignments:[{class:"11",subject:"Physics"},{class:"12",subject:"Physics"}]},
      {email:"chemistry12@cci.demo",name:"Chemistry Teacher",assignments:[{class:"12",subject:"Chemistry"}]}
    ]);
  }

  if (!localStorage.getItem("cciTeachers")) {
    save("cciTeachers", [
      {email:"science6@cci.demo",name:"Science Teacher",phone:"",passwordNote:"Demo account"},
      {email:"math6@cci.demo",name:"Maths Teacher",phone:"",passwordNote:"Demo account"},
      {email:"math7@cci.demo",name:"Maths Teacher",phone:"",passwordNote:"Demo account"},
      {email:"physics12@cci.demo",name:"Physics Teacher",phone:"",passwordNote:"Demo account"},
      {email:"chemistry12@cci.demo",name:"Chemistry Teacher",phone:"",passwordNote:"Demo account"}
    ]);
  }

  if (!localStorage.getItem("cciStudents")) {
    save("cciStudents", [
      {id:"CCI601",name:"Aarav Sharma",class:"6",email:"",phone:"",parent:""},
      {id:"CCI602",name:"Ananya Verma",class:"6",email:"",phone:"",parent:""},
      {id:"CCI603",name:"Rohan Patel",class:"6",email:"",phone:"",parent:""},
      {id:"CCI701",name:"Priya Singh",class:"7",email:"",phone:"",parent:""},
      {id:"CCI702",name:"Kabir Jain",class:"7",email:"",phone:"",parent:""},
      {id:"CCI703",name:"Meera Gupta",class:"7",email:"",phone:"",parent:""},
      {id:"CCI1101",name:"Rahul Yadav",class:"11",email:"",phone:"",parent:""},
      {id:"CCI1102",name:"Sneha Das",class:"11",email:"",phone:"",parent:""},
      {id:"CCI1201",name:"Vikram Joshi",class:"12",email:"",phone:"",parent:""},
      {id:"CCI1202",name:"Kavya Mehta",class:"12",email:"",phone:"",parent:""}
    ]);
  }

  function list(key) {
    const data = read(key, []);
    return Array.isArray(data) ? data : [];
  }

  function classes() {
    return ["6","7","8","9","10","11","12"];
  }

  function teachers() {
    return list("cciTeachers");
  }

  function assignments() {
    return list("cciTeacherAssignments");
  }

  function students() {
    return list("cciStudents");
  }

  function subjectsFor(classNo) {
    const data = read("cciClassSubjects", defaultSubjects);
    return data[String(classNo)] || [];
  }

  function logActivity(message) {
    const data = list("cciAdminActivity");
    data.unshift({
      id:id(),
      message,
      date:new Date().toLocaleString("en-IN")
    });
    save("cciAdminActivity", data.slice(0, 40));
    renderActivity();
  }

  function fillClasses(selectId, includeAll = false) {
    const select = $(selectId);
    if (!select) return;
    const first = includeAll ? '<option value="">All Classes</option>' : "";
    select.innerHTML = first + classes().map(c =>
      `<option value="${c}">Class ${c}</option>`
    ).join("");
  }

  // Teacher and student forms
  fillClasses("studentClass");
  fillClasses("studentFilter", true);
  fillClasses("subjectClass");
  fillClasses("assignmentClass");
  fillClasses("announcementClass", true);
  fillClasses("adminTimeClass");

  $("currentDate").textContent = new Date().toLocaleDateString("en-IN", {
    weekday:"long",day:"numeric",month:"long",year:"numeric"
  });

  // TEACHERS
  function renderTeachers() {
    const people = teachers();
    const assigned = assignments();

    $("teachersTable").innerHTML = people.length ? people.map(t => {
      const entry = assigned.find(a => a.email === t.email);
      const count = entry?.assignments?.length || 0;

      return `<tr>
        <td>${esc(t.name)}</td>
        <td>${esc(t.email)}</td>
        <td>${esc(t.phone || "—")}</td>
        <td>${count}</td>
        <td>
          <button data-edit-teacher="${esc(t.email)}">Edit</button>
          <button data-delete-teacher="${esc(t.email)}" class="danger">Delete</button>
        </td>
      </tr>`;
    }).join("") : '<tr><td colspan="5">No teachers added yet.</td></tr>';

    $("assignmentTeacher").innerHTML = people.map(t =>
      `<option value="${esc(t.email)}">${esc(t.name)} (${esc(t.email)})</option>`
    ).join("");

    $("adminTimeTeacher").innerHTML = people.map(t =>
      `<option value="${esc(t.email)}">${esc(t.name)}</option>`
    ).join("");
  }

  function resetTeacherForm() {
    $("teacherForm").reset();
    $("teacherEditEmail").value = "";
    $("teacherEmail").disabled = false;
    $("teacherPassword").required = true;
    $("teacherFormHeading").textContent = "Add New Teacher";
    $("cancelTeacherEdit").hidden = true;
  }

  $("teacherForm").addEventListener("submit", e => {
    e.preventDefault();

    const email = $("teacherEmail").value.trim().toLowerCase();
    const oldEmail = $("teacherEditEmail").value;
    const data = teachers();

    if (data.some(t => t.email === email && t.email !== oldEmail)) {
      $("teacherMessage").textContent = "This email already exists.";
      return;
    }

    const existing = data.find(t => t.email === oldEmail);
    const password = $("teacherPassword").value;

    if (!existing && password.length < 6) {
      $("teacherMessage").textContent = "Enter a password of at least 6 characters.";
      return;
    }

    if (existing && email !== oldEmail) {
      $("teacherMessage").textContent = "Email cannot be changed in this demo. Keep the original email.";
      return;
    }

    const record = {
      email,
      name:$("teacherName").value.trim(),
      phone:$("teacherPhone").value.trim(),
      passwordNote:password ? "Password set in demo form (not securely stored)" : "Existing demo account"
    };

    if (existing) {
      Object.assign(existing, record);
    } else {
      data.push(record);
    }

    save("cciTeachers", data);

    const assignmentData = assignments();
    const teacherAssignment = assignmentData.find(t => t.email === email);

    if (teacherAssignment) {
      teacherAssignment.name = record.name;
      save("cciTeacherAssignments", assignmentData);
    } else {
      assignmentData.push({email, name:record.name, assignments:[]});
      save("cciTeacherAssignments", assignmentData);
    }

    $("teacherMessage").textContent = "Teacher record saved.";
    resetTeacherForm();
    renderAll();
    logActivity("Saved teacher: " + record.name);
  });

  $("cancelTeacherEdit").addEventListener("click", resetTeacherForm);

  // STUDENTS
  function renderStudents() {
    const filter = $("studentFilter").value;
    const data = students().filter(s => !filter || String(s.class) === filter);

    $("studentsTable").innerHTML = data.length ? data.map(s => `
      <tr>
        <td>${esc(s.id)}</td><td>${esc(s.name)}</td>
        <td>Class ${esc(s.class)}</td><td>${esc(s.phone || "—")}</td>
        <td><button data-edit-student="${esc(s.id)}">Edit</button>
        <button class="danger" data-delete-student="${esc(s.id)}">Delete</button></td>
      </tr>
    `).join("") : '<tr><td colspan="5">No students found.</td></tr>';

    $("feeStudent").innerHTML = students().map(s =>
      `<option value="${esc(s.id)}">${esc(s.name)} - Class ${esc(s.class)} (${esc(s.id)})</option>`
    ).join("");
  }

  function resetStudentForm() {
    $("studentForm").reset();
    $("studentEditId").value = "";
    $("studentId").disabled = false;
    $("studentFormHeading").textContent = "Add New Student";
    $("cancelStudentEdit").hidden = true;
  }

  $("studentForm").addEventListener("submit", e => {
    e.preventDefault();

    const data = students();
    const oldId = $("studentEditId").value;
    const studentId = $("studentId").value.trim().toUpperCase();

    if (data.some(s => s.id === studentId && s.id !== oldId)) {
      $("studentMessage").textContent = "This student ID already exists.";
      return;
    }

    const record = {
      id:studentId,
      name:$("studentName").value.trim(),
      class:$("studentClass").value,
      email:$("studentEmail").value.trim(),
      phone:$("studentPhone").value.trim(),
      parent:$("parentName").value.trim()
    };

    if (oldId) {
      const index = data.findIndex(s => s.id === oldId);
      if (index >= 0) data[index] = record;
    } else {
      data.push(record);
    }

    save("cciStudents", data);
    $("studentMessage").textContent = "Student record saved.";
    resetStudentForm();
    renderAll();
    logActivity("Saved student: " + record.name);
  });

  $("cancelStudentEdit").addEventListener("click", resetStudentForm);
  $("studentFilter").addEventListener("change", renderStudents);

  // CLASSES AND SUBJECTS
  function renderClasses() {
    const data = read("cciClassSubjects", defaultSubjects);

    $("classSubjectList").innerHTML = classes().map(c => `
      <div class="class-subject">
        <b>Class ${c}</b>
        <div class="subject-tags">
          ${(data[c] || []).map(s => `<span class="subject-tag">${esc(s)}</span>`).join("")}
        </div>
      </div>
    `).join("");

    updateAssignmentSubjects();
    updateTimetableSubjects();
  }

  $("subjectForm").addEventListener("submit", e => {
    e.preventDefault();
    const data = read("cciClassSubjects", defaultSubjects);
    const classNo = $("subjectClass").value;
    const subject = $("subjectName").value.trim();

    if (!subject) return;

    data[classNo] = data[classNo] || [];

    if (data[classNo].some(s => s.toLowerCase() === subject.toLowerCase())) {
      $("subjectMessage").textContent = "This subject already exists in this class.";
      return;
    }

    data[classNo].push(subject);
    save("cciClassSubjects", data);
    $("subjectForm").reset();
    $("subjectMessage").textContent = "Subject added.";
    renderClasses();
    logActivity("Added " + subject + " to Class " + classNo);
  });

  // ASSIGNMENTS
  function updateAssignmentSubjects() {
    const classNo = $("assignmentClass").value || "6";
    $("assignmentSubject").innerHTML = subjectsFor(classNo).map(s =>
      `<option value="${esc(s)}">${esc(s)}</option>`
    ).join("");
  }

  function updateTimetableSubjects() {
    const classNo = $("adminTimeClass").value || "6";
    $("adminTimeSubject").innerHTML = subjectsFor(classNo).map(s =>
      `<option value="${esc(s)}">${esc(s)}</option>`
    ).join("");
  }

  $("assignmentClass").addEventListener("change", updateAssignmentSubjects);
  $("adminTimeClass").addEventListener("change", updateTimetableSubjects);

  $("assignmentForm").addEventListener("submit", e => {
    e.preventDefault();

    const email = $("assignmentTeacher").value;
    const classNo = $("assignmentClass").value;
    const subject = $("assignmentSubject").value;

    if (!email || !subject) {
      $("assignmentMessage").textContent = "Add a teacher and select a subject first.";
      return;
    }

    const data = assignments();
    let teacher = data.find(t => t.email === email);
    const person = teachers().find(t => t.email === email);

    if (!teacher) {
      teacher = {email, name:person?.name || email, assignments:[]};
      data.push(teacher);
    }

    teacher.assignments = teacher.assignments || [];

    if (teacher.assignments.some(a =>
      String(a.class) === String(classNo) && a.subject === subject
    )) {
      $("assignmentMessage").textContent = "This assignment already exists.";
      return;
    }

    teacher.assignments.push({class:String(classNo),subject});
    save("cciTeacherAssignments", data);

    $("assignmentMessage").textContent = "Class and subject assigned successfully.";
    renderAssignments();
    renderTeachers();
    logActivity("Assigned Class " + classNo + " " + subject + " to " + teacher.name);
  });

  function renderAssignments() {
    const data = assignments();

    $("assignmentsList").innerHTML = data.length ? data.map(t => `
      <div class="record">
        <div>
          <b>${esc(t.name)} — ${esc(t.email)}</b>
          <p>${(t.assignments || []).map(a =>
            "Class " + esc(a.class) + " " + esc(a.subject)
          ).join(" · ") || "No classes assigned"}</p>
        </div>
        <button class="danger" data-clear-assignments="${esc(t.email)}">Clear Assignments</button>
      </div>
    `).join("") : "No assignments found.";
  }

  // FEES
  $("feeDate").value = new Date().toISOString().slice(0,10);

  function renderFees() {
    const data = list("cciFees");
    const totalExpectedByStudent = {};

    data.forEach(f => {
      totalExpectedByStudent[f.studentId] = Number(f.totalFee || 0);
    });

    const expected = Object.values(totalExpectedByStudent).reduce((a,b) => a+b,0);
    const collected = data.reduce((sum,f) => sum + Number(f.amountPaid || 0),0);
    const pending = Math.max(0,expected-collected);

    $("feeExpected").textContent = money(expected);
    $("feeCollected").textContent = money(collected);
    $("feePending").textContent = money(pending);

    $("totalCollected").textContent = money(collected);

    $("feesTable").innerHTML = data.length ? data.slice().reverse().map(f => `
      <tr>
        <td>${esc(f.studentName)}</td><td>${esc(f.class)}</td>
        <td>${money(f.totalFee)}</td><td>${money(f.amountPaid)}</td>
        <td>${money(Math.max(0,Number(f.totalFee)-Number(f.totalPaidForStudent)))}</td>
        <td>${esc(f.date)}</td><td>${esc(f.mode)}</td>
      </tr>
    `).join("") : '<tr><td colspan="7">No fee records yet.</td></tr>';
  }

  $("feeForm").addEventListener("submit", e => {
    e.preventDefault();

    const student = students().find(s => s.id === $("feeStudent").value);
    if (!student) {
      $("feeMessage").textContent = "Please add a student first.";
      return;
    }

    const totalFee = Number($("feeTotal").value);
    const paidNow = Number($("feePaid").value);

    const oldRecords = list("cciFees").filter(f => f.studentId === student.id);
    const alreadyPaid = oldRecords.reduce((sum,f) => sum + Number(f.amountPaid || 0),0);

    if (totalFee < 0 || paidNow < 0 || alreadyPaid + paidNow > totalFee) {
      $("feeMessage").textContent = "Check the total fee and payment amount. Payment cannot exceed the remaining fee.";
      return;
    }

    const data = list("cciFees");
    data.push({
      id:id(), studentId:student.id, studentName:student.name,
      class:student.class, totalFee, amountPaid:paidNow,
      totalPaidForStudent:alreadyPaid+paidNow,
      date:$("feeDate").value, mode:$("feeMode").value,
      reference:$("feeReference").value.trim()
    });

    save("cciFees",data);
    $("feeMessage").textContent = "Payment record saved.";
    e.currentTarget.reset();
    $("feeDate").value = new Date().toISOString().slice(0,10);
    renderFees();
    logActivity("Recorded fee payment for " + student.name);
  });

  // ADMIN ANNOUNCEMENTS
  function renderAdminAnnouncements() {
    const data = list("cciAnnouncements").filter(x => x.adminCreated);

    $("adminAnnouncementsList").innerHTML = data.length ? data.map(a => `
      <div class="record"><div>
        <b>${esc(a.title)}</b>
        <p>${esc(a.audience)} · ${esc(a.class ? "Class " + a.class : "All Classes")} · ${esc(a.priority)}</p>
        <small>${esc(a.message)}</small>
      </div><button class="danger" data-delete-announcement="${esc(a.id)}">Delete</button></div>
    `).join("") : "No institute announcements yet.";
  }

  $("adminAnnouncementForm").addEventListener("submit", e => {
    e.preventDefault();

    const data = list("cciAnnouncements");
    data.unshift({
      id:id(), adminCreated:true, teacherEmail:"",
      title:$("adminAnnouncementTitle").value.trim(),
      message:$("adminAnnouncementText").value.trim(),
      audience:$("announcementAudience").value,
      class:$("announcementClass").value,
      priority:$("adminAnnouncementPriority").value,
      date:new Date().toISOString()
    });

    save("cciAnnouncements",data);
    e.currentTarget.reset();
    $("adminAnnouncementMessage").textContent = "Announcement published.";
    renderAdminAnnouncements();
    logActivity("Published an institute announcement");
  });

  // TIMETABLE
  function renderAdminTimetable() {
    const data = list("cciAdminTimetable");

    $("adminTimetableList").innerHTML = data.length ? data.map(t => `
      <div class="record"><div>
        <b>Class ${esc(t.class)} · ${esc(t.subject)}</b>
        <p>${esc(t.teacherName)} · ${esc(t.day)} · ${esc(t.start)} - ${esc(t.end)}</p>
        <small>${esc(t.room || "Room not specified")}</small>
      </div><button class="danger" data-delete-timetable="${esc(t.id)}">Delete</button></div>
    `).join("") : "No timetable entries yet.";
  }

  $("adminTimetableForm").addEventListener("submit", e => {
    e.preventDefault();

    const start = $("adminTimeStart").value;
    const end = $("adminTimeEnd").value;

    if (!start || !end || start >= end) {
      $("adminTimeMessage").textContent = "Please select a valid time range.";
      return;
    }

    const email = $("adminTimeTeacher").value;
    const person = teachers().find(t => t.email === email);
    const data = list("cciAdminTimetable");

    data.push({
      id:id(), class:$("adminTimeClass").value,
      subject:$("adminTimeSubject").value,
      teacherEmail:email, teacherName:person?.name || email,
      day:$("adminTimeDay").value,start,end,
      room:$("adminTimeRoom").value.trim()
    });

    save("cciAdminTimetable",data);
    $("adminTimeMessage").textContent = "Timetable saved.";
    e.currentTarget.reset();
    renderAdminTimetable();
    logActivity("Added a timetable entry");
  });

  // REPORT EXPORT
  function csvDownload(filename, rows) {
    const csv = rows.map(row => row.map(value =>
      '"' + String(value ?? "").replace(/"/g,'""') + '"'
    ).join(",")).join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {type:"text/csv;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  $("exportStudents").addEventListener("click", () => {
    csvDownload("CCI-Students.csv", [
      ["Student ID","Name","Class","Email","Phone","Parent"],
      ...students().map(s => [s.id,s.name,s.class,s.email,s.phone,s.parent])
    ]);
  });

  $("exportTeachers").addEventListener("click", () => {
    csvDownload("CCI-Teachers.csv", [
      ["Name","Email","Phone","Assignments"],
      ...teachers().map(t => {
        const a = assignments().find(x => x.email === t.email);
        return [t.name,t.email,t.phone,(a?.assignments || []).map(x => "Class "+x.class+" "+x.subject).join("; ")];
      })
    ]);
  });

  $("exportFees").addEventListener("click", () => {
    csvDownload("CCI-Fees.csv", [
      ["Student","Student ID","Class","Total Fee","Paid","Date","Mode","Reference"],
      ...list("cciFees").map(f => [f.studentName,f.studentId,f.class,f.totalFee,f.amountPaid,f.date,f.mode,f.reference])
    ]);
  });

  $("exportAttendance").addEventListener("click", () => {
    const data = read("cciAttendance",{});
    const rows = [["Attendance Key","Student ID","Status"]];
    Object.entries(data).forEach(([key,records]) => {
      Object.entries(records || {}).forEach(([studentId,status]) => rows.push([key,studentId,status]));
    });
    csvDownload("CCI-Attendance.csv",rows);
  });

  function renderReports() {
    const data = read("cciAttendance",{});
    const counts = {Present:0,Absent:0};
    Object.values(data).forEach(record => Object.values(record || {}).forEach(status => {
      if (status === "Present" || status === "Absent") counts[status]++;
    }));

    $("attendanceReport").innerHTML =
      `<p>Recorded Present: <b>${counts.Present}</b></p>
       <p>Recorded Absent: <b>${counts.Absent}</b></p>
       <p>Total recorded attendance entries: <b>${counts.Present+counts.Absent}</b></p>`;
  }

  // TABLE ACTIONS
  document.addEventListener("click", e => {
    const editTeacher = e.target.closest("[data-edit-teacher]");
    const deleteTeacher = e.target.closest("[data-delete-teacher]");
    const editStudent = e.target.closest("[data-edit-student]");
    const deleteStudent = e.target.closest("[data-delete-student]");
    const clearAssignments = e.target.closest("[data-clear-assignments]");
    const deleteAnnouncement = e.target.closest("[data-delete-announcement]");
    const deleteTimetable = e.target.closest("[data-delete-timetable]");

    if (editTeacher) {
      const t = teachers().find(x => x.email === editTeacher.dataset.editTeacher);
      if (!t) return;
      $("teacherEditEmail").value = t.email;
      $("teacherName").value = t.name;
      $("teacherEmail").value = t.email;
      $("teacherEmail").disabled = true;
      $("teacherPhone").value = t.phone || "";
      $("teacherPassword").required = false;
      $("teacherPassword").value = "";
      $("teacherFormHeading").textContent = "Edit Teacher";
      $("cancelTeacherEdit").hidden = false;
      $("teacherForm").scrollIntoView({behavior:"smooth"});
    }

    if (deleteTeacher) {
      const email = deleteTeacher.dataset.deleteTeacher;
      if (!confirm("Delete this teacher and their assignments?")) return;
      save("cciTeachers",teachers().filter(t => t.email !== email));
      save("cciTeacherAssignments",assignments().filter(t => t.email !== email));
      renderAll();
      logActivity("Deleted teacher " + email);
    }

    if (editStudent) {
      const s = students().find(x => x.id === editStudent.dataset.editStudent);
      if (!s) return;
      $("studentEditId").value = s.id;
      $("studentId").value = s.id;
      $("studentId").disabled = true;
      $("studentName").value = s.name;
      $("studentClass").value = s.class;
      $("studentEmail").value = s.email || "";
      $("studentPhone").value = s.phone || "";
      $("parentName").value = s.parent || "";
      $("studentFormHeading").textContent = "Edit Student";
      $("cancelStudentEdit").hidden = false;
      $("studentForm").scrollIntoView({behavior:"smooth"});
    }

    if (deleteStudent) {
      const studentId = deleteStudent.dataset.deleteStudent;
      if (!confirm("Delete this student record?")) return;
      save("cciStudents",students().filter(s => s.id !== studentId));
      renderAll();
      logActivity("Deleted student " + studentId);
    }

    if (clearAssignments) {
      const email = clearAssignments.dataset.clearAssignments;
      if (!confirm("Remove all assignments from this teacher?")) return;
      const data = assignments();
      const t = data.find(x => x.email === email);
      if (t) t.assignments = [];
      save("cciTeacherAssignments",data);
      renderAll();
      logActivity("Cleared assignments for " + email);
    }

    if (deleteAnnouncement) {
      const announcementId = deleteAnnouncement.dataset.deleteAnnouncement;
      save("cciAnnouncements",list("cciAnnouncements").filter(a => a.id !== announcementId));
      renderAdminAnnouncements();
    }

    if (deleteTimetable) {
      const timetableId = deleteTimetable.dataset.deleteTimetable;
      save("cciAdminTimetable",list("cciAdminTimetable").filter(t => t.id !== timetableId));
      renderAdminTimetable();
    }
  });

  function renderActivity() {
    const data = list("cciAdminActivity");
    $("recentActivity").innerHTML = data.length ? data.slice(0,7).map(a =>
      `<div class="record"><div><b>${esc(a.message)}</b><p>${esc(a.date)}</p></div></div>`
    ).join("") : "No activity recorded yet.";
  }

  function renderOverview() {
    $("totalTeachers").textContent = teachers().length;
    $("totalStudents").textContent = students().length;
    $("totalClasses").textContent = classes().length;
    $("totalCollected").textContent = money(
      list("cciFees").reduce((sum,f) => sum + Number(f.amountPaid || 0),0)
    );
  }

  function renderAll() {
    renderTeachers();
    renderStudents();
    renderClasses();
    renderAssignments();
    renderFees();
    renderAdminAnnouncements();
    renderAdminTimetable();
    renderOverview();
    renderReports();
    renderActivity();
  }

  // NAVIGATION
  const pageTitles = {
    overview:"Dashboard Overview",
    teachers:"Teacher Management",
    students:"Student Management",
    classes:"Classes & Subjects",
    assignments:"Teacher Assignments",
    fees:"Fee Management",
    announcements:"Institute Announcements",
    timetable:"Institute Timetable",
    reports:"Institute Reports"
  };

  function openPage(page) {
    if (!pageTitles[page]) return;

    document.querySelectorAll(".page").forEach(section => {
      section.classList.toggle("active",section.id === page);
    });

    document.querySelectorAll(".nav-item").forEach(button => {
      button.classList.toggle("active",button.dataset.page === page);
    });

    $("pageTitle").textContent = pageTitles[page];
    $("sidebar").classList.remove("open");
    history.replaceState(null,"","#"+page);
  }

  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click",() => openPage(button.dataset.page));
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click",() => openPage(button.dataset.go));
  });

  $("menuToggle").addEventListener("click",() => $("sidebar").classList.toggle("open"));

  $("logoutBtn").addEventListener("click",() => {
    localStorage.removeItem("cciSession");
    window.location.href = "login.html";
  });

  renderAll();
  const initialPage = location.hash.slice(1);
  openPage(pageTitles[initialPage] ? initialPage : "overview");
});
