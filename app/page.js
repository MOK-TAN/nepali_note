// 'use client';
// import { useEffect, useState } from 'react';
// import { initDB, clearNotes } from '../lib/db';
// import { generateDailyTemplate } from '../lib/template';
// import { getNepaliDateEnglish } from '../lib/date';

// export default function Home() {
//   const [notes, setNotes] = useState([]);
//   const [todayNote, setTodayNote] = useState(null);
//   const [tempInputs, setTempInputs] = useState({});
//   const [editingContent, setEditingContent] = useState({}); // track which content is being edited

//   const templateSections = generateDailyTemplate('dummy-date').sections;

//   const handleReset = async () => {
//     await clearNotes();
  
//     window.location.reload(); // optional: refresh to show fresh state
//   };

//   useEffect(() => {
//     async function loadNotes() {
//       const db = await initDB();
//       const store = db.transaction('daily_notes', 'readwrite').objectStore('daily_notes');

//       const todayDate = getNepaliDateEnglish();

//       let today = await store.get(todayDate);
//       if (!today) {
//         today = generateDailyTemplate(todayDate);
//         await store.put(today);
//       } else {
//         today.sections = today.sections.filter((section) =>
//           templateSections.some((temp) => temp.title === section.title)
//         );
//       }
//       setTodayNote(today);

//       let allNotes = await store.getAll();
//       allNotes = allNotes.filter((n) => n.date !== todayDate);
//       allNotes = allNotes.map((note) => ({
//         ...note,
//         sections: note.sections.filter((section) =>
//           templateSections.some((temp) => temp.title === section.title)
//         ),
//       }));
//       allNotes.sort((a, b) => b.date.localeCompare(a.date));
//       setNotes(allNotes);
//     }

//     loadNotes();
//   }, []);

//   const handleTempChange = (noteDate, sIdx, value) => {
//     setTempInputs((prev) => ({
//       ...prev,
//       [noteDate]: { ...(prev[noteDate] || {}), [sIdx]: value },
//     }));
//   };

//   const handleAddContent = async (noteDate, sIdx) => {
//     const db = await initDB();
//     const tx = db.transaction('daily_notes', 'readwrite');
//     const store = tx.objectStore('daily_notes');

//     const note = noteDate === todayNote.date ? todayNote : await store.get(noteDate);
//     const newContent = tempInputs[noteDate]?.[sIdx];
//     if (!newContent || newContent.trim() === '') return;

//     if (!note.sections[sIdx].contentList) note.sections[sIdx].contentList = [];
//     note.sections[sIdx].contentList.push(newContent);

//     setTempInputs((prev) => ({
//       ...prev,
//       [noteDate]: { ...(prev[noteDate] || {}), [sIdx]: '' },
//     }));

//     await store.put(note);

//     if (noteDate === todayNote.date) setTodayNote({ ...note });
//     setNotes((prev) =>
//       prev.map((n) => (n.date === noteDate ? { ...n, sections: note.sections } : n))
//     );
//   };

//   const handleEditContent = (noteDate, sIdx, cIdx) => {
//     setEditingContent({ noteDate, sIdx, cIdx });
//     const content = (noteDate === todayNote.date ? todayNote : notes.find(n => n.date === noteDate))
//       .sections[sIdx].contentList[cIdx];
//     setTempInputs((prev) => ({
//       ...prev,
//       [noteDate]: { ...(prev[noteDate] || {}), [`${sIdx}-${cIdx}`]: content },
//     }));
//   };

//   const handleSaveEdit = async (noteDate, sIdx, cIdx) => {
//     const db = await initDB();
//     const tx = db.transaction('daily_notes', 'readwrite');
//     const store = tx.objectStore('daily_notes');

//     const note = noteDate === todayNote.date ? todayNote : await store.get(noteDate);
//     note.sections[sIdx].contentList[cIdx] = tempInputs[noteDate][`${sIdx}-${cIdx}`];

//     await store.put(note);

//     if (noteDate === todayNote.date) setTodayNote({ ...note });
//     setNotes((prev) =>
//       prev.map((n) => (n.date === noteDate ? { ...n, sections: note.sections } : n))
//     );

//     setEditingContent({});
//   };

//   const handleDeleteContent = async (noteDate, sIdx, cIdx) => {
//     const db = await initDB();
//     const tx = db.transaction('daily_notes', 'readwrite');
//     const store = tx.objectStore('daily_notes');

//     const note = noteDate === todayNote.date ? todayNote : await store.get(noteDate);
//     note.sections[sIdx].contentList.splice(cIdx, 1);

//     await store.put(note);

//     if (noteDate === todayNote.date) setTodayNote({ ...note });
//     setNotes((prev) =>
//       prev.map((n) => (n.date === noteDate ? { ...n, sections: note.sections } : n))
//     );
//   };

//   const renderSections = (note) =>
//     note.sections.map((section, sIdx) => {
//       const inputVal = tempInputs[note.date]?.[sIdx] || '';
//       const contents = section.contentList || [];

//       return (
//         <div
//           key={sIdx}
//           className="bg-white shadow-md rounded-lg p-4 mb-4 border border-gray-200"
//         >
//           <h3 className="text-lg text-black font-semibold mb-2">{section.title}</h3>

//           {contents.map((c, i) => {
//             const isEditing =
//               editingContent.noteDate === note.date &&
//               editingContent.sIdx === sIdx &&
//               editingContent.cIdx === i;
//             const isLink = c.match(/^(https?:\/\/|www\.)/i);

//             return (
//               <div key={i} className="mb-2 flex items-center space-x-2">
//                 {isEditing ? (
//                   <>
//                     <input
//                       type="text"
//                       value={tempInputs[note.date][`${sIdx}-${i}`]}
//                       onChange={(e) =>
//                         setTempInputs((prev) => ({
//                           ...prev,
//                           [note.date]: {
//                             ...(prev[note.date] || {}),
//                             [`${sIdx}-${i}`]: e.target.value,
//                           },
//                         }))
//                       }
//                       className="flex-1 border border-gray-300 rounded-md p-1"
//                     />
//                     <button
//                       onClick={() => handleSaveEdit(note.date, sIdx, i)}
//                       className="bg-green-500 text-white px-2 rounded"
//                     >
//                       Save
//                     </button>
//                   </>
//                 ) : isLink ? (
//                   <a
//                     href={c.startsWith('http') ? c : 'https://' + c}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="text-blue-600 hover:underline break-words flex-1"
//                   >
//                     {c}
//                   </a>
//                 ) : (
//                   <span className="text-gray-800 break-words flex-1">{c}</span>
//                 )}
//                 {!isEditing && (
//                   <>
//                     <button
//                       onClick={() => handleEditContent(note.date, sIdx, i)}
//                       className="text-yellow-500 px-1"
//                     >
//                       Edit
//                     </button>
//                     <button
//                       onClick={() => handleDeleteContent(note.date, sIdx, i)}
//                       className="text-red-500 px-1"
//                     >
//                       Delete
//                     </button>
//                   </>
//                 )}
//               </div>
//             );
//           })}

//           <textarea
//             value={inputVal}
//             onChange={(e) => handleTempChange(note.date, sIdx, e.target.value)}
//             placeholder="Add content here..."
//             className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 mb-2 text-gray-800"
//           />
//           {inputVal.trim() !== '' && (
//             <button
//               onClick={() => handleAddContent(note.date, sIdx)}
//               className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded-md transition-all"
//             >
//               Add
//             </button>
//           )}
//         </div>
//       );
//     });

//   return (
//     <div className="p-4 md:p-8 font-sans max-w-3xl mx-auto">
//       {todayNote && (
//         <div className="mb-6">
//           <h1 className="text-3xl font-bold mb-4 text-gray-900">{todayNote.date}</h1>
//           {renderSections(todayNote)}
//         </div>
//       )}

//       {notes.map((note) => (
//         <div key={note.date} className="mb-6">
//           <h2 className="text-2xl font-semibold mb-3 text-gray-800">{note.date}</h2>
//           {renderSections(note)}
//         </div>
//       ))}

//         <button
//         onClick={handleReset}
//         className="mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
//       >
//         Reset All Notes
//       </button>

//     </div>
//   );
// }

'use client';
import { useEffect, useState } from 'react';
import {
  initDB,
  clearNotes,
  exportNotesToJSON,
  importNotesFromJSON,
} from '../lib/db';
import { generateDailyTemplate } from '../lib/template';
import { getNepaliDateEnglish } from '../lib/date';

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [todayNote, setTodayNote] = useState(null);
  const [tempInputs, setTempInputs] = useState({});
  const [editingContent, setEditingContent] = useState({}); // track which content is being edited

  const templateSections = generateDailyTemplate('dummy-date').sections;

  const handleReset = async () => {
    await clearNotes();
    window.location.reload();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importNotesFromJSON(file);
      window.location.reload();
    } catch (err) {
      console.error('Failed to import JSON:', err);
    }
  };

  const handleExport = () => {
    exportNotesToJSON();
  };

  useEffect(() => {
    async function loadNotes() {
      const db = await initDB();
      const store = db.transaction('daily_notes', 'readwrite').objectStore('daily_notes');

      const todayDate = getNepaliDateEnglish();

      let today = await store.get(todayDate);
      if (!today) {
        today = generateDailyTemplate(todayDate);
        await store.put(today);
      } else {
        today.sections = today.sections.filter((section) =>
          templateSections.some((temp) => temp.title === section.title)
        );
      }
      setTodayNote(today);

      let allNotes = await store.getAll();
      allNotes = allNotes.filter((n) => n.date !== todayDate);
      allNotes = allNotes.map((note) => ({
        ...note,
        sections: note.sections.filter((section) =>
          templateSections.some((temp) => temp.title === section.title)
        ),
      }));
      allNotes.sort((a, b) => b.date.localeCompare(a.date));
      setNotes(allNotes);
    }

    loadNotes();
  }, []);

  const handleTempChange = (noteDate, sIdx, value) => {
    setTempInputs((prev) => ({
      ...prev,
      [noteDate]: { ...(prev[noteDate] || {}), [sIdx]: value },
    }));
  };

  const handleAddContent = async (noteDate, sIdx) => {
    const db = await initDB();
    const tx = db.transaction('daily_notes', 'readwrite');
    const store = tx.objectStore('daily_notes');

    const note = noteDate === todayNote.date ? todayNote : await store.get(noteDate);
    const newContent = tempInputs[noteDate]?.[sIdx];
    if (!newContent || newContent.trim() === '') return;

    if (!note.sections[sIdx].contentList) note.sections[sIdx].contentList = [];
    note.sections[sIdx].contentList.push(newContent);

    setTempInputs((prev) => ({
      ...prev,
      [noteDate]: { ...(prev[noteDate] || {}), [sIdx]: '' },
    }));

    await store.put(note);

    if (noteDate === todayNote.date) setTodayNote({ ...note });
    setNotes((prev) =>
      prev.map((n) => (n.date === noteDate ? { ...n, sections: note.sections } : n))
    );
  };

  const handleEditContent = (noteDate, sIdx, cIdx) => {
    setEditingContent({ noteDate, sIdx, cIdx });
    const content = (noteDate === todayNote.date ? todayNote : notes.find(n => n.date === noteDate))
      .sections[sIdx].contentList[cIdx];
    setTempInputs((prev) => ({
      ...prev,
      [noteDate]: { ...(prev[noteDate] || {}), [`${sIdx}-${cIdx}`]: content },
    }));
  };

  const handleSaveEdit = async (noteDate, sIdx, cIdx) => {
    const db = await initDB();
    const tx = db.transaction('daily_notes', 'readwrite');
    const store = tx.objectStore('daily_notes');

    const note = noteDate === todayNote.date ? todayNote : await store.get(noteDate);
    note.sections[sIdx].contentList[cIdx] = tempInputs[noteDate][`${sIdx}-${cIdx}`];

    await store.put(note);

    if (noteDate === todayNote.date) setTodayNote({ ...note });
    setNotes((prev) =>
      prev.map((n) => (n.date === noteDate ? { ...n, sections: note.sections } : n))
    );

    setEditingContent({});
  };

  const handleDeleteContent = async (noteDate, sIdx, cIdx) => {
    const db = await initDB();
    const tx = db.transaction('daily_notes', 'readwrite');
    const store = tx.objectStore('daily_notes');

    const note = noteDate === todayNote.date ? todayNote : await store.get(noteDate);
    note.sections[sIdx].contentList.splice(cIdx, 1);

    await store.put(note);

    if (noteDate === todayNote.date) setTodayNote({ ...note });
    setNotes((prev) =>
      prev.map((n) => (n.date === noteDate ? { ...n, sections: note.sections } : n))
    );
  };

  const renderSections = (note) =>
    note.sections.map((section, sIdx) => {
      const inputVal = tempInputs[note.date]?.[sIdx] || '';
      const contents = section.contentList || [];

      return (
        <div
          key={sIdx}
          className="bg-white shadow-md rounded-lg p-4 mb-4 border border-gray-200"
        >
          <h3 className="text-lg text-black font-semibold mb-2">{section.title}</h3>

          {contents.map((c, i) => {
            const isEditing =
              editingContent.noteDate === note.date &&
              editingContent.sIdx === sIdx &&
              editingContent.cIdx === i;
            const isLink = c.match(/^(https?:\/\/|www\.)/i);

            return (
              <div key={i} className="mb-2 flex items-center space-x-2">
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={tempInputs[note.date][`${sIdx}-${i}`]}
                      onChange={(e) =>
                        setTempInputs((prev) => ({
                          ...prev,
                          [note.date]: {
                            ...(prev[note.date] || {}),
                            [`${sIdx}-${i}`]: e.target.value,
                          },
                        }))
                      }
                      className="flex-1 border border-gray-300 rounded-md p-1"
                    />
                    <button
                      onClick={() => handleSaveEdit(note.date, sIdx, i)}
                      className="bg-green-500 text-white px-2 rounded"
                    >
                      Save
                    </button>
                  </>
                ) : isLink ? (
                  <a
                    href={c.startsWith('http') ? c : 'https://' + c}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-words flex-1"
                  >
                    {c}
                  </a>
                ) : (
                  <span className="text-gray-800 break-words flex-1">{c}</span>
                )}
                {!isEditing && (
                  <>
                    <button
                      onClick={() => handleEditContent(note.date, sIdx, i)}
                      className="text-yellow-500 px-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteContent(note.date, sIdx, i)}
                      className="text-red-500 px-1"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            );
          })}

          <textarea
            value={inputVal}
            onChange={(e) => handleTempChange(note.date, sIdx, e.target.value)}
            placeholder="Add content here..."
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 mb-2 text-gray-800"
          />
          {inputVal.trim() !== '' && (
            <button
              onClick={() => handleAddContent(note.date, sIdx)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded-md transition-all"
            >
              Add
            </button>
          )}
        </div>
      );
    });

  return (
    <div className="p-4 md:p-8 font-sans max-w-3xl mx-auto">
      {todayNote && (
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-4 text-gray-900">{todayNote.date}</h1>
          {renderSections(todayNote)}
        </div>
      )}

      {notes.map((note) => (
        <div key={note.date} className="mb-6">
          <h2 className="text-2xl font-semibold mb-3 text-gray-800">{note.date}</h2>
          {renderSections(note)}
        </div>
      ))}

      <div className="flex flex-wrap gap-4 mt-6">
        <button
          onClick={handleReset}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Reset All Notes
        </button>

        <button
          onClick={handleExport}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Export Notes to JSON
        </button>

        <label className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600">
          Import Notes JSON
          <input
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}


