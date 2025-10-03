import React, { useState, useEffect } from "react";

function App() {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem("notes");
    return saved ? JSON.parse(saved) : [];
  });
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [tags, setTags] = useState("");
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [selectedNote, setSelectedNote] = useState(null);
  const [view, setView] = useState("notes");
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const colors = [
    "bg-red-100",
    "bg-green-100",
    "bg-blue-100",
    "bg-yellow-100",
    "bg-purple-100",
    "bg-pink-100",
    "bg-teal-100",
    "bg-orange-100",
  ];

  const getRandomColor = () =>
    colors[Math.floor(Math.random() * colors.length)];

  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;

    if (editId) {
      setNotes((prevNotes) =>
        prevNotes.map((note) =>
          note.id === editId
            ? {
              ...note,
              title,
              desc,
              tags: tags
                .split(",")
                .map((t) => t.trim())
                .filter((t) => t),
            }
            : note
        )
      );
      setEditId(null);
    } else {
      const newNote = {
        id: Date.now(),
        title,
        desc,
        color: getRandomColor(),
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t),
        pinned: false,
        archived: false,
        deleted: false,
      };
      setNotes([newNote, ...notes]);
    }
    setTitle("");
    setDesc("");
    setTags("");
    setShowModal(false);
  };

  const togglePin = (id) =>
    setNotes((prevNotes) =>
      prevNotes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );

  const toggleArchive = (id) =>
    setNotes((prevNotes) =>
      prevNotes.map((n) => (n.id === id ? { ...n, archived: !n.archived } : n))
    );

  const deleteNote = (id) =>
    setNotes((prevNotes) =>
      prevNotes.map((n) => (n.id === id ? { ...n, deleted: true } : n))
    );

  const recoverNote = (id) =>
    setNotes((prevNotes) =>
      prevNotes.map((n) => (n.id === id ? { ...n, deleted: false } : n))
    );

  const removePermanently = (id) =>
    setNotes((prevNotes) => prevNotes.filter((n) => n.id !== id));

  const editNote = (note) => {
    setTitle(note.title);
    setDesc(note.desc);
    setTags(note.tags.join(", "));
    setEditId(note.id);
    setShowModal(true);
  };

  const allTags = [...new Set(notes.flatMap((n) => n.tags))];

  const filteredNotes = notes
    .filter((note) => {
      if (view === "notes") return !note.archived && !note.deleted;
      if (view === "archived") return note.archived && !note.deleted;
      if (view === "trash") return note.deleted;
      return false;
    })
    .filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.desc.toLowerCase().includes(search.toLowerCase())
    )
    .filter((n) => (tagFilter ? n.tags.includes(tagFilter) : true))
    .sort((a, b) => (view === "notes" ? b.pinned - a.pinned : 0));

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-stone-100 shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Notes App</h1>
        <div className="flex gap-4">
          {["notes", "archived", "trash"].map((v) => (
            <button
              key={v}
              className={`px-4 py-2 rounded-lg font-medium ${view === v
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-blue-100 transition"
                }`}
              onClick={() => setView(v)}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 transition"
          >
            + Add Note
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto flex flex-wrap gap-3 p-6">
        <input
          type="text"
          placeholder="Search notes..."
          className="flex-1 px-4 py-3 border rounded-lg focus:ring focus:ring-blue-300 text-gray-700"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {allTags.length > 0 && (
          <select
            className="px-4 py-3 border rounded-lg focus:ring focus:ring-blue-300 text-gray-700"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option value="">All Tags</option>
            {allTags.map((tag, idx) => (
              <option key={idx} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
      </div>

      {filteredNotes.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto p-6">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`${note.color} p-5 rounded-2xl shadow-md transition hover:shadow-xl`}
            >
              <div className="flex flex-wrap justify-between mb-3 gap-2">
                {view === "notes" && (
                  <>
                    <button
                      onClick={() => togglePin(note.id)}
                      className="text-sm font-medium bg-white px-3 py-1 rounded hover:bg-gray-100 transition"
                    >
                      {note.pinned ? "Unpin" : "Pin"}
                    </button>
                    <button
                      onClick={() => toggleArchive(note.id)}
                      className="text-sm font-medium bg-white px-3 py-1 rounded hover:bg-gray-100 transition"
                    >
                      Archive
                    </button>
                    <button
                      onClick={() => editNote(note)}
                      className="text-sm font-medium bg-white px-3 py-1 rounded hover:bg-gray-100 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="text-sm font-medium bg-red-200 px-3 py-1 rounded hover:bg-red-300 transition"
                    >
                      Trash
                    </button>
                  </>
                )}
                {view === "archived" && (
                  <button
                    onClick={() => toggleArchive(note.id)}
                    className="text-sm font-medium bg-white px-3 py-1 rounded hover:bg-gray-100 transition"
                  >
                    Unarchive
                  </button>
                )}
                {view === "trash" && (
                  <>
                    <button
                      onClick={() => recoverNote(note.id)}
                      className="text-sm font-medium bg-green-200 px-3 py-1 rounded hover:bg-green-300 transition"
                    >
                      Recover
                    </button>
                    <button
                      onClick={() => removePermanently(note.id)}
                      className="text-sm font-medium bg-red-200 px-3 py-1 rounded hover:bg-red-300 transition"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>

              <h2
                className="text-xl font-semibold mb-2 cursor-pointer hover:underline"
                onClick={() => setSelectedNote(note)}
              >
                {note.title}
              </h2>
              <p
                className="text-gray-800 mb-3 cursor-pointer"
                onClick={() => setSelectedNote(note)}
              >
                {note.desc.length > 150
                  ? note.desc.substring(0, 150) + "..."
                  : note.desc}
              </p>

              <div className="flex flex-wrap gap-2">
                {note.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 mt-10 text-lg">
          {view === "trash"
            ? "Trash is empty."
            : view === "archived"
              ? "No archived notes."
              : "No notes found."}
        </p>
      )}

      {selectedNote && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white max-w-md w-full p-6 rounded-2xl shadow-xl relative">
            <button
              onClick={() => setSelectedNote(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 font-semibold"
            >
              Close
            </button>
            <h2 className="text-2xl font-bold mb-4">{selectedNote.title}</h2>
            <p className="text-gray-700 mb-4 whitespace-pre-line">
              {selectedNote.desc}
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedNote.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white max-w-md w-full p-6 rounded-2xl shadow-xl relative">
            <h2 className="text-xl font-bold mb-4">
              {editId ? "Edit Note" : "Add Note"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Title"
                className="w-full px-4 py-3 border rounded-lg focus:ring focus:ring-blue-300 text-gray-700"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                placeholder="Description"
                className="w-full px-4 py-3 border rounded-lg focus:ring focus:ring-blue-300 text-gray-700"
                rows="4"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
              <input
                type="text"
                placeholder="Tags (comma separated)"
                className="w-full px-4 py-3 border rounded-lg focus:ring focus:ring-blue-300 text-gray-700"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                >
                  {editId ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
