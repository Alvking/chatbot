const APIKEY = "";
const MODEL = "gemini-2.5-flash";
const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${APIKEY}`;

const chatwindow = document.querySelector(".chatwindow");
const chatlog = document.querySelector(".chatlog");
const chatinput = document.getElementById("user-input");
const sendbtn = document.getElementById("send-btn");
// create and append a message bubble
// type is "user" or "bot"; classes in HTML are `user-message` and `bot-message`
function appendMessage(text, type) {
    const msgdiv = document.createElement("div");
    // choose class names used by the page styles
    msgdiv.classList.add(type === "user" ? "user-message" : "bot-message");
    msgdiv.textContent = text;
    chatlog.appendChild(msgdiv);
    // scroll to latest
    chatlog.scrollTop = chatlog.scrollHeight;
}
//the sendMessage function is called when the user clicks the send button or presses enter in the input field
 async function sendMessage(){
    const text = chatinput.value.trim();
    //if the input field is empty, do not send the message
    if(!text) return;
    appendMessage(text, "user")  
    //clear the input field after sending the message
    chatinput.value = "";

    const requestBody = {
        contents: [{ parts: [{ text: text }] }] //keep the user's original shape; API responses vary so we guard below
    };
    try{
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody)
        });
        // if response is not ok, show error and stop
        if (!res.ok) {
            const textErr = await res.text();
            appendMessage(`Error: ${res.status} ${res.statusText} - ${textErr}`, "bot");
            return;
        }
        const data = await res.json(); // parse the response as json and extract the generated text from the response
        let bottext = "";//try several paths to extract the generated text depending on API shape
        try{
            //the API response can have different shapes depending on the model and the request, so we try several paths to extract the generated text
            bottext = data.candidates?.[0]?.content?.parts?.[0]?.text ||
                      data.candidates?.[0]?.content?.[0]?.text ||
                      data.output?.[0]?.content?.[0]?.text ||
                      JSON.stringify(data).slice(0, 1000);
        }catch(e){
            bottext = JSON.stringify(data).slice(0, 1000);
        }
        appendMessage(bottext, "bot");
    }catch(err){
        appendMessage("Error: " + err.message, "bot");

    }

    
 }
sendbtn.addEventListener("click", sendMessage);
chatinput.addEventListener("keypress", (e) => {
    if(e.key === "Enter"){
        sendMessage();
    }
});



