import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, Users, BookOpen, UserCheck, GraduationCap } from 'lucide-react';

const SchoolManagementSystem = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([
    { id: 1, name: 'MIS', teacher: '' },
    { id: 2, name: 'Conference', teacher: '' },
    { id: 3, name: 'Class A', teacher: '' }
  ]);
  const [subjects, setSubjects] = useState([
    { id: 1, name: 'Microsoft Windows' },
    { id: 2, name: 'Microsoft Word' },
    { id: 3, name: 'Microsoft PowerPoint' },
    { id: 4, name: 'Microsoft Excel' }
  ]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [activeTab, setActiveTab] = useState('sessions');
  const [selectedClass, setSelectedClass] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [bulkInput, setBulkInput] = useState('');
  const [showBulkAdd, setShowBulkAdd] = useState(false);

  // Form states
  const [newSession, setNewSession] = useState('');
  const [newClass, setNewClass] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newTeacher, setNewTeacher] = useState({ name: '', email: '' });
  const [newStudent, setNewStudent] = useState({
    name: '',
    classId: '',
    sessionId: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('schoolData');
    if (saved) {
      const data = JSON.parse(saved);
      setSessions(data.sessions || []);
      setClasses(data.classes || classes);
      setSubjects(data.subjects || subjects);
      setStudents(data.students || []);
      setTeachers(data.teachers || []);
      setCurrentSession(data.currentSession || null);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('schoolData', JSON.stringify({
      sessions,
      classes,
      subjects,
      students,
      teachers,
      currentSession
    }));
  }, [sessions, classes, subjects, students, teachers, currentSession]);

  const addSession = () => {
    if (!newSession.trim()) return;
    const session = {
      id: Date.now(),
      name: newSession,
      startDate: new Date().toISOString().split('T')[0],
      active: true
    };
    setSessions([...sessions, session]);
    setCurrentSession(session.id);
    setNewSession('');
  };

  const endSession = (sessionId) => {
    setSessions(sessions.map(s => 
      s.id === sessionId ? { ...s, active: false, endDate: new Date().toISOString().split('T')[0] } : s
    ));
  };

  const addClass = () => {
    if (!newClass.trim()) return;
    setClasses([...classes, { id: Date.now(), name: newClass, teacher: '' }]);
    setNewClass('');
  };

  const addSubject = () => {
    if (!newSubject.trim()) return;
    setSubjects([...subjects, { id: Date.now(), name: newSubject }]);
    setNewSubject('');
  };

  const addTeacher = () => {
    if (!newTeacher.name.trim()) return;
    setTeachers([...teachers, { id: Date.now(), ...newTeacher }]);
    setNewTeacher({ name: '', email: '' });
  };

  const assignTeacher = (classId, teacherId) => {
    setClasses(classes.map(c => 
      c.id === classId ? { ...c, teacher: teacherId } : c
    ));
  };

  const addStudent = () => {
    if (!newStudent.name.trim() || !newStudent.classId || !currentSession) return;
    
    const grades = {};
    const attendance = {};
    subjects.forEach(sub => {
      grades[sub.id] = null;
      attendance[sub.id] = 0;
    });

    const student = {
      id: Date.now(),
      name: newStudent.name,
      classId: parseInt(newStudent.classId),
      sessionId: currentSession,
      grades,
      attendance
    };

    setStudents([...students, student]);
    setNewStudent({ name: '', classId: '', sessionId: '' });
  };

  const bulkAddStudents = () => {
    if (!bulkInput.trim() || !selectedClass || !currentSession) return;
    
    const names = bulkInput.split('\n').filter(n => n.trim());
    const newStudents = names.map(name => {
      const grades = {};
      const attendance = {};
      subjects.forEach(sub => {
        grades[sub.id] = null;
        attendance[sub.id] = 0;
      });

      return {
        id: Date.now() + Math.random(),
        name: name.trim(),
        classId: selectedClass,
        sessionId: currentSession,
        grades,
        attendance
      };
    });

    setStudents([...students, ...newStudents]);
    setBulkInput('');
    setShowBulkAdd(false);
  };

  const updateGrade = (studentId, subjectId, grade) => {
    setStudents(students.map(s => 
      s.id === studentId 
        ? { ...s, grades: { ...s.grades, [subjectId]: grade === '' ? null : parseFloat(grade) } }
        : s
    ));
  };

  const updateAttendance = (studentId, subjectId, days) => {
    setStudents(students.map(s => 
      s.id === studentId 
        ? { ...s, attendance: { ...s.attendance, [subjectId]: days === '' ? 0 : parseInt(days) } }
        : s
    ));
  };

  const deleteStudent = (studentId) => {
    setStudents(students.filter(s => s.id !== studentId));
  };

  const getClassName = (classId) => {
    return classes.find(c => c.id === classId)?.name || 'Unknown';
  };

  const getTeacherName = (teacherId) => {
    return teachers.find(t => t.id === teacherId)?.name || 'Unassigned';
  };

  const getSessionName = (sessionId) => {
    return sessions.find(s => s.id === sessionId)?.name || 'Unknown';
  };

  const filteredStudents = selectedClass 
    ? students.filter(s => s.classId === selectedClass && s.sessionId === currentSession)
    : students.filter(s => s.sessionId === currentSession);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">School Management System</h1>
          {currentSession && (
            <p className="text-gray-600">Current Session: <span className="font-semibold">{getSessionName(currentSession)}</span></p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="flex border-b">
            {['sessions', 'classes', 'subjects', 'teachers', 'students', 'grades'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-medium capitalize ${
                  activeTab === tab 
                    ? 'border-b-2 border-blue-500 text-blue-600' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'sessions' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Sessions</h2>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Session name (e.g., 2024 Spring)"
                    value={newSession}
                    onChange={(e) => setNewSession(e.target.value)}
                    className="flex-1 px-4 py-2 border rounded-lg"
                  />
                  <button onClick={addSession} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
                    <Plus size={20} /> Add Session
                  </button>
                </div>
                <div className="space-y-2">
                  {sessions.map(session => (
                    <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold">{session.name}</p>
                        <p className="text-sm text-gray-600">
                          Started: {session.startDate} {session.endDate && `| Ended: ${session.endDate}`}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {session.active ? (
                          <>
                            <button
                              onClick={() => setCurrentSession(session.id)}
                              className={`px-3 py-1 rounded ${currentSession === session.id ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
                            >
                              {currentSession === session.id ? 'Active' : 'Set Active'}
                            </button>
                            <button
                              onClick={() => endSession(session.id)}
                              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                              End Session
                            </button>
                          </>
                        ) : (
                          <span className="px-3 py-1 bg-gray-300 text-gray-600 rounded">Ended</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'classes' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Classes</h2>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Class name"
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    className="flex-1 px-4 py-2 border rounded-lg"
                  />
                  <button onClick={addClass} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
                    <Plus size={20} /> Add Class
                  </button>
                </div>
                <div className="space-y-2">
                  {classes.map(cls => (
                    <div key={cls.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold">{cls.name}</p>
                        <p className="text-sm text-gray-600">Teacher: {getTeacherName(cls.teacher)}</p>
                      </div>
                      <select
                        value={cls.teacher}
                        onChange={(e) => assignTeacher(cls.id, parseInt(e.target.value))}
                        className="px-3 py-2 border rounded"
                      >
                        <option value="">Assign Teacher</option>
                        {teachers.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'subjects' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Subjects</h2>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Subject name"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="flex-1 px-4 py-2 border rounded-lg"
                  />
                  <button onClick={addSubject} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
                    <Plus size={20} /> Add Subject
                  </button>
                </div>
                <div className="space-y-2">
                  {subjects.map(subject => (
                    <div key={subject.id} className="p-4 border rounded-lg">
                      <p className="font-semibold">{subject.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'teachers' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Teachers</h2>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Teacher name"
                    value={newTeacher.name}
                    onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})}
                    className="flex-1 px-4 py-2 border rounded-lg"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newTeacher.email}
                    onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
                    className="flex-1 px-4 py-2 border rounded-lg"
                  />
                  <button onClick={addTeacher} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
                    <Plus size={20} /> Add Teacher
                  </button>
                </div>
                <div className="space-y-2">
                  {teachers.map(teacher => (
                    <div key={teacher.id} className="p-4 border rounded-lg">
                      <p className="font-semibold">{teacher.name}</p>
                      <p className="text-sm text-gray-600">{teacher.email}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        Classes: {classes.filter(c => c.teacher === teacher.id).map(c => c.name).join(', ') || 'None'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'students' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Students</h2>
                {!currentSession ? (
                  <p className="text-red-500">Please select an active session first</p>
                ) : (
                  <>
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        placeholder="Student name"
                        value={newStudent.name}
                        onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                        className="flex-1 px-4 py-2 border rounded-lg"
                      />
                      <select
                        value={newStudent.classId}
                        onChange={(e) => setNewStudent({...newStudent, classId: e.target.value})}
                        className="px-4 py-2 border rounded-lg"
                      >
                        <option value="">Select Class</option>
                        {classes.map(cls => (
                          <option key={cls.id} value={cls.id}>{cls.name}</option>
                        ))}
                      </select>
                      <button onClick={addStudent} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
                        <Plus size={20} /> Add Student
                      </button>
                      <button onClick={() => setShowBulkAdd(!showBulkAdd)} className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2">
                        <Users size={20} /> Bulk Add
                      </button>
                    </div>

                    {showBulkAdd && (
                      <div className="mb-4 p-4 border rounded-lg bg-gray-50">
                        <h3 className="font-semibold mb-2">Bulk Add Students</h3>
                        <select
                          value={selectedClass || ''}
                          onChange={(e) => setSelectedClass(parseInt(e.target.value))}
                          className="w-full px-4 py-2 border rounded-lg mb-2"
                        >
                          <option value="">Select Class</option>
                          {classes.map(cls => (
                            <option key={cls.id} value={cls.id}>{cls.name}</option>
                          ))}
                        </select>
                        <textarea
                          placeholder="Enter student names (one per line)"
                          value={bulkInput}
                          onChange={(e) => setBulkInput(e.target.value)}
                          className="w-full px-4 py-2 border rounded-lg mb-2"
                          rows="5"
                        />
                        <button onClick={bulkAddStudents} className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
                          Add All Students
                        </button>
                      </div>
                    )}

                    <div className="mb-4">
                      <select
                        onChange={(e) => setSelectedClass(e.target.value ? parseInt(e.target.value) : null)}
                        className="px-4 py-2 border rounded-lg"
                      >
                        <option value="">All Classes</option>
                        {classes.map(cls => (
                          <option key={cls.id} value={cls.id}>{cls.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      {filteredStudents.map(student => (
                        <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <p className="font-semibold">{student.name}</p>
                            <p className="text-sm text-gray-600">Class: {getClassName(student.classId)}</p>
                          </div>
                          <button
                            onClick={() => deleteStudent(student.id)}
                            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'grades' && (
              <div>
                <h2 className="text-xl font-bold mb-4">Grades & Attendance</h2>
                {!currentSession ? (
                  <p className="text-red-500">Please select an active session first</p>
                ) : (
                  <>
                    <div className="mb-4">
                      <select
                        onChange={(e) => setSelectedClass(e.target.value ? parseInt(e.target.value) : null)}
                        className="px-4 py-2 border rounded-lg"
                      >
                        <option value="">Select Class</option>
                        {classes.map(cls => (
                          <option key={cls.id} value={cls.id}>{cls.name}</option>
                        ))}
                      </select>
                    </div>

                    {selectedClass && (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-gray-100">
                              <th className="border p-2 text-left">Student</th>
                              {subjects.map(sub => (
                                <th key={sub.id} className="border p-2 text-center" colSpan="2">
                                  <div className="font-semibold">{sub.name}</div>
                                  <div className="text-xs text-gray-600 flex justify-around">
                                    <span>Grade</span>
                                    <span>Days</span>
                                  </div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {filteredStudents.map(student => (
                              <tr key={student.id}>
                                <td className="border p-2 font-medium">{student.name}</td>
                                {subjects.map(sub => (
                                  <React.Fragment key={sub.id}>
                                    <td className="border p-2">
                                      <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={student.grades[sub.id] ?? ''}
                                        onChange={(e) => updateGrade(student.id, sub.id, e.target.value)}
                                        className="w-full px-2 py-1 border rounded text-center"
                                        placeholder="0-100"
                                      />
                                    </td>
                                    <td className="border p-2">
                                      <input
                                        type="number"
                                        min="0"
                                        value={student.attendance[sub.id] ?? 0}
                                        onChange={(e) => updateAttendance(student.id, sub.id, e.target.value)}
                                        className="w-full px-2 py-1 border rounded text-center"
                                        placeholder="Days"
                                      />
                                    </td>
                                  </React.Fragment>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchoolManagementSystem;