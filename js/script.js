
document.addEventListener("DOMContentLoaded", function () {

    // GET HTML ELEMENTS
    const tableBody = document.getElementById("tableBody");
    const searchInput = document.getElementById("searchInput");
    const downloadBtn = document.getElementById("downloadBtn");

    const totalRecords = document.getElementById("totalRecords");
    const totalAuthors = document.getElementById("totalAuthors");
    const totalTags = document.getElementById("totalTags");
    const recordCount = document.getElementById("recordCount");
    const datasetMessage = document.getElementById("datasetMessage");

    let allRecords = [];

    // LOAD CSV DATA
    async function loadDataset() {
        try {
            const response = await fetch("data/scraped_data.csv");

            if (!response.ok) {
                throw new Error("CSV file not found.");
            }

            const csvText = await response.text();
            const rows = parseCSV(csvText);

            if (rows.length < 2) {
                throw new Error("No dataset records found.");
            }

            const headers = rows[0].map(h => h.trim().toLowerCase());

            const quoteIndex = headers.indexOf("quote");
            const authorIndex = headers.indexOf("author");
            const tagsIndex = headers.indexOf("tags");

            if (quoteIndex === -1 || authorIndex === -1 || tagsIndex === -1) {
                throw new Error("CSV must contain quote, author and tags columns.");
            }

            allRecords = rows.slice(1)
                .filter(row => row.some(value => value.trim() !== ""))
                .map((row, index) => ({
                    id: index + 1,
                    quote: row[quoteIndex] || "",
                    author: row[authorIndex] || "",
                    tags: row[tagsIndex] || ""
                }));

            // UPDATE STATISTICS
            updateStatistics();

            // DISPLAY TABLE
            displayRecords(allRecords);

            datasetMessage.textContent =
                "Dataset loaded successfully! " + allRecords.length +
                " records are available.";

        } catch (error) {
            console.error(error);

            tableBody.innerHTML =
                '<tr><td colspan="4">Unable to load dataset.</td></tr>';

            recordCount.textContent = "Dataset loading failed.";

            if (datasetMessage) {
                datasetMessage.textContent =
                    error.message + " Check your data folder and local server.";
            }
        }
    }

    // CSV PARSER
    function parseCSV(text) {
        const rows = [];
        let row = [];
        let value = "";
        let insideQuotes = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const next = text[i + 1];

            if (char === '"' && insideQuotes && next === '"') {
                value += '"';
                i++;
            } else if (char === '"') {
                insideQuotes = !insideQuotes;
            } else if (char === "," && !insideQuotes) {
                row.push(value);
                value = "";
            } else if ((char === "\n" || char === "\r") && !insideQuotes) {
                if (char === "\r" && next === "\n") {
                    i++;
                }

                row.push(value);
                rows.push(row);
                row = [];
                value = "";
            } else {
                value += char;
            }
        }

        if (value.length > 0 || row.length > 0) {
            row.push(value);
            rows.push(row);
        }

        return rows;
    }

    // UPDATE DATASET STATISTICS
    function updateStatistics() {
        const authors = new Set(
            allRecords.map(record => record.author.trim())
                .filter(Boolean)
        );

        const tags = new Set();

        allRecords.forEach(record => {
            record.tags.split("|").forEach(tag => {
                if (tag.trim()) {
                    tags.add(tag.trim());
                }
            });
        });

        totalRecords.textContent = allRecords.length;
        totalAuthors.textContent = authors.size;
        totalTags.textContent = tags.size;
    }

    // DISPLAY RECORDS
    function displayRecords(records) {
        tableBody.innerHTML = "";

        if (records.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="4">No matching records found.</td></tr>';
        } else {
            records.forEach(record => {
                const tr = document.createElement("tr");

                [record.id, record.quote, record.author, record.tags]
                    .forEach(value => {
                        const td = document.createElement("td");
                        td.textContent = value;
                        tr.appendChild(td);
                    });

                tableBody.appendChild(tr);
            });
        }

        recordCount.textContent =
            "Showing " + records.length + " of " +
            allRecords.length + " records.";
    }

    // SEARCH RECORDS
    searchInput.addEventListener("input", function () {
        const keyword = this.value.toLowerCase().trim();

        const filteredRecords = allRecords.filter(record =>
            record.quote.toLowerCase().includes(keyword) ||
            record.author.toLowerCase().includes(keyword) ||
            record.tags.toLowerCase().includes(keyword)
        );

        displayRecords(filteredRecords);
    });

    // DOWNLOAD CSV
    downloadBtn.addEventListener("click", function () {
        const link = document.createElement("a");

        link.href = "data/scraped_data.csv";
        link.download = "scraped_data.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();
    });

    // START LOADING
    loadDataset();

});
