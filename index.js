exports.handler = async (event) => {
  console.log("Incoming Lex Event:", JSON.stringify(event, null, 2));

  const intentName = event.sessionState.intent.name;
  const slots = event.sessionState.intent.slots || {};
 const audio_url = "https://training-data-connect.s3.ap-southeast-1.amazonaws.com/on-hold-music.mp3";
  // Safety check
  if (intentName !== "balance-inquiry") {
      return closeResponse(
          event,
          `<speak>Sorry, I cannot help with that request.</speak>`
      );
  }

  // STEP 1: Ask for Account Number
  if (!slots.accountNumber || !slots.accountNumber.value) {
      return elicitSlotResponse(
          event,
          "accountNumber",
          `<speak>What's your account number? Please enter or say tweleve digits account number.</speak>`
      );
  }

  const accountNumber = slots.accountNumber.value.interpretedValue;

  // STEP 2: Validate Account Number (12 digits)
  if (!/^\d{12}$/.test(accountNumber)) {
      return elicitSlotResponse(
          event,
          "accountNumber",
          `<speak>The account number must be exactly twelve digits. Please try again.</speak>`
      );
  }

  // STEP 3: Inform user – Checking balance
  if (!event.sessionAttributes?.balanceChecked) {

      event.sessionAttributes = {
          ...event.sessionAttributes,
          balanceChecked: "true"
      };

    //   return {
    //       sessionState: {
    //           sessionAttributes: event.sessionAttributes,
    //           dialogAction: { type: "Close" },
    //           intent: {
    //               name: intentName,
    //               state: "InProgress"
    //           }
    //       },
    //       messages: [{
    //           contentType: "SSML",
    //           content: `<speak>
    //               Checking your account balance.
    //               <break time="1s"/>
    //               Please be on hold for a minute while I get the details.
    //           </speak>`
    //       }]
    //   };

    // Replace with your S3 audio file URL
    
    console.log("Audio URL: ", audio_url); // Debugging log

    return {
        sessionState: {
            sessionAttributes: event.sessionAttributes,
            dialogAction: { type: "Close" },
            intent: {
                name: intentName,
                state: "InProgress"
            }
        },
        messages: [
            {
                contentType: "SSML",
                content: `<speak>
                    Checking your account balance.
                    <break time="1s"/>
                    Please be on hold for a minute while I get the details.
                </speak>`
            },
            {
                contentType: "CustomPayload",
                content: JSON.stringify({
                    event: "PlaybackAudio",
                    audioUrl: audio_url
                })
            }
        ]
    };
    
    return response
  }

  // STEP 4: Simulate 60-second wait
  await sleep(10000);

  // STEP 5: Final Balance Response
  return closeResponse(
      event,
      `<speak>
          Your account balance is
          123.65.
          Thank you for calling.
      </speak>`
  );
};

// -------- Helper Functions --------

function elicitSlotResponse(event, slotName, ssml) {
  return {
      sessionState: {
          sessionAttributes: event.sessionAttributes || {},
          dialogAction: {
              type: "ElicitSlot",
              slotToElicit: slotName
          },
          intent: {
              name: event.sessionState.intent.name,
              slots: event.sessionState.intent.slots,
              state: "InProgress"
          }
      },
      messages: [{
          contentType: "SSML",
          content: ssml
      }]
  };
}

function closeResponse(event, ssml) {
  return {
      sessionState: {
          sessionAttributes: event.sessionAttributes || {},
          dialogAction: { type: "Close" },
          intent: {
              name: event.sessionState.intent.name,
              state: "Fulfilled"
          }
      },
      messages: [{
          contentType: "SSML",
          content: ssml
      }]
  };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
