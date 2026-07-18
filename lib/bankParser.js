export function parseBankStatement(rawText) {
    // 1. Standardize the text (remove newlines, fix "blank.")
    const normalizedText = rawText
        .replace(/\r?\n|\r/g, " ")
        .replace(/blank\./g, "")
        .replace(/Column/g, "");

    // 2. Split the entire text into chunks using the word "Date" as the separator
    const chunks = normalizedText.split(/Date\s+/);
    const transactions = [];

    chunks.forEach(chunk => {
        // We only care about chunks that start with a valid date (e.g., 01 May 24)
        const dateMatch = chunk.match(/^(\d{2}\s[A-Za-z]{3}\s\d{2})/);
        
        if (dateMatch) {
            const date = dateMatch[1];

            // Helper to get text between two markers
            const extractBetween = (startMarker, endMarker) => {
                const startIndex = chunk.indexOf(startMarker);
                const endIndex = chunk.indexOf(endMarker);
                if (startIndex === -1 || endIndex === -1) return "";
                return chunk.substring(startIndex + startMarker.length, endIndex).trim();
            };

            // Extract based on the labels found in your OCR
            const description = extractBetween("Description", "Type");
            const type = extractBetween("Type", "Money In");
            const moneyIn = extractBetween("Money In (£)", "Money Out");
            const moneyOut = extractBetween("Money Out (£)", "Balance");
            
            // Balance is everything after "Balance (£)" until the end of this chunk
            const balancePart = chunk.split("Balance (£)")[1] || "";
            const balance = balancePart.trim().split(" ")[0]; // Get the first word (the number)

            // Validation: Only add if we have a total/balance (prevents header noise)
            if (balance) {
                transactions.push({
                    Date: date,
                    Description: description.replace(/\s+/g, " "), // Clean extra spaces
                    Type: type,
                    "Money In (£)": moneyIn === "0.00" ? "" : moneyIn,
                    "Money Out (£)": moneyOut === "0.00" ? "" : moneyOut,
                    "Balance (£)": balance
                });
            }
        }
    });

    return transactions;
}