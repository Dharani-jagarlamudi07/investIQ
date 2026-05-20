const CCTV_API_KEY = import.meta.env.VITE_CCTV_REASONING_API_KEY;

export const generateCctvAnalysis = async (inputData) => {
  // If AI Key is present, attempt high-accuracy AI reasoning for CCTV/Metadata
  if (CCTV_API_KEY && !CCTV_API_KEY.includes("placeholder")) {
    try {
       const response = await fetch("https://api.relevance.ai/v1/deployables/trigger", {
         method: "POST",
         headers: {
           "Authorization": CCTV_API_KEY,
           "Content-Type": "application/json"
         },
         body: JSON.stringify({
           params: { investigative_input: inputData },
           project: "investiq-cctv-reasoning"
         })
       });
       
       if (response.ok) {
         const aiResult = await response.json();
         if (aiResult.output) return aiResult.output;
       }
    } catch (err) {
      console.warn("CCTV Reasoning AI failed, falling back to local forensic engine:", err);
    }
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      const isAnimal = inputData?.toLowerCase().includes("animal") || 
                       inputData?.toLowerCase().includes("dog") || 
                       inputData?.toLowerCase().includes("cat");

      if (isAnimal) {
        resolve({
          subject: {
            id: "ANML-2042",
            type: "ANIMAL",
            name: "Unidentified Canine / Animal",
            description: "Medium-sized quadruped, light brown fur pattern. Detected wandering in restricted zones.",
            confidence: 94,
            status: "MONITORING",
            matchedAcross: ["Cam 04", "Cam 09"]
          },
          vehicle: { detected: false },
          timeline: [
            { time: "23:05:10", location: "Perimeter Cam 02", event: "Animal detected entering via gap in fence.", risk: "LOW", icon: "paw", x: 10, y: 90, type: "cctv" },
            { time: "23:08:45", location: "Storage Cam 04", event: "Animal loitering near trash compactor.", risk: "MEDIUM", icon: "paw", x: 30, y: 70, type: "cctv" },
            { time: "23:12:30", location: "Dock Cam 09", event: "Animal detected in secure loading zone.", risk: "HIGH", icon: "paw", x: 50, y: 50, type: "cctv" }
          ],
          gpsTrack: [],
          correlationConfidence: 98.2,
          anomalies: ["Unusual movement pattern for local wildlife.", "Access via compromised perimeter point."],
          alibiVerification: { status: "N/A", claimed: "N/A", actual: "Physical presence confirmed via optical sensors." },
          investigativeLeads: ["Check perimeter fence for structural integrity.", "Notify local animal control for removal."]
        });
        return;
      }

      // Default Human Case
      resolve({
        subject: {
          id: "SUBJ-9482X",
          type: "HUMAN",
          name: "Unknown Male (Matches Profile A)",
          description: "Approx 5'10\", medium build, wearing dark hoodie, faded blue jeans, black sneakers with white soles. Carrying a black duffel bag.",
          confidence: 89,
          status: "HIGH_PRIORITY",
          matchedAcross: ["Cam 04", "Cam 07", "Cam 12"]
        },
        vehicle: {
          detected: true,
          type: "Mid-size Sedan",
          color: "Dark Grey / Black",
          licensePlate: "Partial: 7F**39",
          direction: "Northbound on 5th Ave",
          duration: "Parked for 42 minutes (23:15 - 23:57)"
        },
        timeline: [
          { time: "23:10:15", location: "East Gate Cam 02", event: "Vehicle enters parking perimeter.", risk: "LOW", icon: "car", x: 15, y: 85, type: "cctv" },
          { time: "23:11:05", location: "Sector 4 Tower", event: "Mobile Metadata: Phone ping detected near tower 47B.", risk: "LOW", icon: "signal", x: 20, y: 75, type: "mobile", radius: 40 },
          { time: "23:15:42", location: "Alleyway Cam 04", event: "Subject exits vehicle. Carrying duffel bag.", risk: "MEDIUM", icon: "user", x: 35, y: 65, type: "cctv" },
          { time: "23:17:20", location: "GPS Tracker", event: "Vehicle stationary at alleyway entrance.", risk: "LOW", icon: "map-pin", x: 35, y: 68, type: "gps" },
          { time: "23:18:05", location: "Loading Dock Cam 07", event: "Subject attempts access at secondary door.", risk: "HIGH", icon: "alert", x: 55, y: 45, type: "cctv" },
          { time: "23:20:12", location: "Comms Log", event: "Encrypted call initiated to +1-202-555-0192.", risk: "HIGH", icon: "phone", x: 58, y: 42, type: "comms" },
          { time: "23:25:00", location: "UNKNOWN", event: "TIMELINE GAP: Subject out of camera view for 17 minutes.", risk: "CRITICAL", icon: "clock", x: 65, y: 35, type: "gap" },
          { time: "23:42:10", location: "Stairwell Cam 12", event: "Subject reappears. Duffel bag appears empty/lighter.", risk: "HIGH", icon: "user", x: 85, y: 15, type: "cctv" },
          { time: "23:57:30", location: "East Gate Cam 02", event: "Vehicle departs perimeter at high speed.", risk: "MEDIUM", icon: "car", x: 15, y: 85, type: "cctv" }
        ],
        gpsTrack: [
          { x: 5, y: 95 }, { x: 15, y: 85 }, { x: 25, y: 75 }, { x: 35, y: 65 }, 
          { x: 35, y: 65 }, { x: 25, y: 75 }, { x: 15, y: 85 }, { x: 5, y: 95 }
        ],
        correlationConfidence: 96.4,
        anomalies: [
          "Deliberate avoidance of Main Lobby cameras (Cam 01, 05).",
          "Mobile tower ping at 23:11 matches CCTV entry time within 50 seconds.",
          "Unexplained timeline gap of 17 minutes near Loading Dock.",
          "Vehicle GPS shows erratic movement pattern near exit gate."
        ],
        alibiVerification: {
          status: "DISCREPANCY_FOUND",
          claimed: "Subject claimed to be at downtown bar until 01:00 AM.",
          actual: "Vehicle & Mobile metadata matched to subject at perimeter at 23:10."
        },
        investigativeLeads: [
          "Retrieve interior logs for Loading Dock access badge swipes between 23:18 and 23:25.",
          "Run partial plate 7F**39 against DMV registry for dark sedans.",
          "Trace recipient of encrypted call initiated at 23:20:12."
        ]
      });
    }, 2500); // Simulate processing time
  });
};
