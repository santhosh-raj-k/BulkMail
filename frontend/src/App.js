import { useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:2108";

function App() {
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [emailList, setEmailList] = useState([]);

  function handleText(evt) {
    setMsg(evt.target.value);
  }

  function handleSend() {
    if (emailList.length === 0) {
      alert("Please upload a file with email addresses first");
      return;
    }
    if (!msg.trim()) {
      alert("Please enter a message");
      return;
    }

    setSending(true);
    axios
      .post(`${API_URL}/sendmail`, { msg, emaillist: emailList })
      .then((res) => {
        if (res.data === true) {
          alert("Mail sent successfully");
        } else {
          alert("Failed to send mail");
        }
      })
      .catch(() => {
        alert("Could not reach the server");
      })
      .finally(() => {
        setSending(false);
      });
  }

  function handleFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      const data = e.target.result;
      const workbook = XLSX.read(data, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, { header: "A" });
      const emails = rows
        .map((row) => row.A)
        .filter((email) => typeof email === "string" && email.trim() !== "");
      setEmailList(emails);
    };

    reader.readAsBinaryString(file);
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-blue-950 text-white text-center shadow-md">
        <h1 className="text-3xl font-bold px-5 py-5">Bulk Mail</h1>
      </div>

      <div className="bg-blue-800 text-white text-center">
        <h1 className="font-medium px-5 py-4 text-lg">
          We can help your business with sending multiple emails at once
        </h1>
      </div>

      <div className="bg-blue-600 text-white text-center">
        <h1 className="font-semibold px-5 py-4 text-xl">Drag and Drop</h1>
      </div>

      <div className="flex flex-col items-center px-5 py-10">
        <div className="bg-white w-full max-w-2xl p-8 rounded-xl shadow-lg">
          <textarea
            className="w-full h-40 outline-none px-4 py-4 border border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 resize-none"
            placeholder="Enter the email text..."
            onChange={handleText}
            value={msg}
          ></textarea>

          <div className="mt-6 mb-6">
            <input
              onChange={handleFile}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="w-full border-2 border-dashed border-blue-400 bg-blue-50 py-6 px-4 rounded-lg cursor-pointer"
            />
          </div>

          <p className="text-gray-700 text-center font-medium mb-6">
            Total Emails in the file : {emailList.length}
          </p>

          <button
            onClick={handleSend}
            disabled={sending}
            className="bg-blue-950 hover:bg-blue-800 transition duration-300 px-8 py-3 rounded-lg text-white font-semibold w-full disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;