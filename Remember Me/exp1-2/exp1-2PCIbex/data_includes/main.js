PennController.ResetPrefix(null);

// DebugOff()   // Uncomment this line only when you are 100% done designing your experiment


const voucher = b64_md5((Date.now() + Math.random()).toString()); // Voucher code generator

const askQuestion = (successCallback, failureCallback, waitTime) => (row) => (row.QUESTION=="1" ? [
  newText( "answer_correct" , row.CORRECT ),
  newText( "answer_wrong" , row.WRONG ),

  newCanvas("Canvas", 600, 100)
    .center()
    .add(0, 0, newText(row.FRAGE))
    .add(   0 , 50 , newText("1 =") )
    .add( 300 , 50 , newText("2 =") )
    .add(  40 , 50 , getText("answer_correct") )
    .add( 340 , 50 , getText("answer_wrong") )
    .print()
  ,
  // Shuffle the position of the answers. Answer keys are 1 for left and 2 for right
  newSelector("answer")
    .add( getText("answer_correct") , getText("answer_wrong") )
    .shuffle()
    .keys("1","2")
    .log()
    .print()
    .once()
    .wait()
    .test.selected( "answer_correct" )
    .success.apply(null, successCallback().concat(
        [getText("answer_correct").css("border-bottom", "5px solid lightCoral")]
    ))
    .failure.apply(null, failureCallback().concat(
        [getText("answer_wrong").css("border-bottom", "5px solid lightCoral")]
    )),

  // Wait for feedback and to display which option was selected
  newTimer("wait", waitTime)
    .start()
    .wait()
] : []);

const askExerciseQuestion = askQuestion(
  () => [newText("<b>Correct!</b>").color("LightGreen").center().print()],
  () => [newText("<b>Incorrect!</b>").color("Crimson").center().print()],
  1000
);

const askTrialQuestion = askQuestion(
  () => [getVar("ACCURACY").set(v=>[...v,true])],
  () => [
    getVar("ACCURACY").set(v=>[...v,false]),
    newText("<b>Incorrect!</b>")
      .color("Crimson")
      .center()
      .print(),
    // need to repeat the css code, unfortunately, because of the time that follows
    getText("answer_wrong").css("border-bottom", "5px solid lightCoral"),
    // Penalty for the wrong answer is waiting 1000 ms before continuing
    newTimer("wait", 1000)
      .start()
      .wait()
  ],
  300
);

// display a primer that can be clicked away by pressing space bar
const newPrimer = () => [
  newText('primer','*')
    .css("font-size", "30pt")
    .css("margin-top", "8px")
    .center()
    .print(),
  newKey(" ").wait(),
  getText('primer').remove(),
];

Header(
    // Declare global variables to store the participant's ID and demographic information
    //newVar("ID").global(),
    newVar("ENGLISH").global(),
    newVar("LAND").global(),
    newVar("NATIVE").global(),
    newVar("AGE").global(),
    newVar("GENDER").global(),
    newVar("HAND").global(),
    newVar("ACCURACY", []).global()
)
//Add the particimant info to all trials' results lines
//.log( "id"     , getVar("ID") )
.log( "english" , getVar("ENGLISH") )
.log( "land"   , getVar("LAND") )
.log( "native" , getVar("NATIVE") )
.log( "age"    , getVar("AGE") )
.log( "gender" , getVar("GENDER") )
.log( "hand"   , getVar("HAND") )
.log( "code"   , voucher );

// Sequence of events: consent to ethics statement required to start the experiment, participant information, instructions, exercise, transition screen, main experiment, result logging, and end screen.
Sequence("ethics", "setcounter", "participants", "instructions", randomize("exercise"), "start_experiment", rshuffle("experiment-adv", "experiment-verb", "experiment-adj", "experiment-FG_only", "experiment-th_only","experiment-sub_only"), SendResults(), "end")

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Ethics agreement: participants must agree before continuing
newTrial("ethics",
    newHtml("ethics_explanation", "ethics.html")
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .print()
    ,
newHtml("form", `<div class='fancy'><input name='consent' id='consent' type='checkbox'><label for='consent'>I am 18 years old and understand the information given above, and I voluntarily agree to participate in the research described.</label></div>`)
        .cssContainer({"margin":"1em"})
        .print()
    ,
    newFunction( () => $("#consent").change( e=>{
        if (e.target.checked) getButton("go_to_info").enable()._runPromises();
        else getButton("go_to_info").disable()._runPromises();
    }) ).call()
    ,
    newButton("go_to_info", "Start Experiment")
        .cssContainer({"margin":"1em"})
        .disable()
        .print()
        .wait()
);

// Start the next list as soon as the participant agrees to the ethics statement
// This is different from PCIbex's normal behavior, which is to move to the next list once 
// the experiment is completed. In my experiment, multiple participants are likely to start 
// the experiment at the same time, leading to a disproportionate assignment of participants
// to lists.
SetCounter("setcounter");

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Participant information: questions appear as soon as information is input
newTrial("participants",
    defaultText
        .cssContainer({"margin-top":"1em", "margin-bottom":"1em"})
        .print()
    ,
    newText("participant_info_header", "<div class='fancy'><h2>Demographic Information.</h2><p>Your information is anonymous.</p></div>")
    //,
    // Participant ID (6-place)
    //newText("participantID", "<b>Please input your participant ID.</b><br>(Please confirm your entry with <em>ENTER</em>)")
    //,
    //newTextInput("input_ID")
    //    .length(6)
    //    .log()
    //    .print()
    //    .wait()
    ,
    // English native speaker question
    newText("<b>How old were you when you first started acquiring English? (E.g., “0, because my parents spoke English to me from birth,” or “I was 6 when I began learning English in school”.)?</b><br>(Please confirm your entry with <em>ENTER</em>)")
    ,
    newTextInput("input_english")
        .log()
        //.labelsPosition("right")
        .print()
        .wait()
    ,
    // Federal state of origin
    newText("<b>What country and state/province/territory/etc. of that country were you born in?</b><br>(Please confirm your entry with <em>ENTER</em>)")
    ,
    newTextInput("land")
        .log()
        .print()
        .wait()
    ,
    // Other native languages
    newText("<b>What other languages do you speak? Please include languages that you have studied or been exposed to for at least one month.?</b><br>(Please confirm your entry with <em>ENTER</em>)")
    ,
    newTextInput("input_native")
        .log()
        .print()
        .wait()
    ,
    // Age
    newText("<b>Age in years</b><br>(Please confirm your entry with <em>ENTER</em>)")
    ,
    newTextInput("input_age")
        .length(2)
        .log()
        .print()
        .wait()
    ,
    // Gender
    newText("<b>Gender</b>")
    ,
    newTextInput("input_gender")
        .log()
        .print()
        .wait()
    ,
    // Handedness
    newText("<b>Handedness</b>")
    ,
    newScale("input_hand", "right", "left", "both")
        .radio()
        .log()
        .labelsPosition("right")
        .print()
        .wait()
    ,
    // Clear error messages if the participant changes the input
    newKey("just for callback", "") 
        .callback( getText("errorage").remove() , getText("errorID").remove() )
    ,
    // Formatting text for error messages
    defaultText.color("Crimson").print()
    ,
    // Continue. Only validate a click when ID and age information is input properly
    newButton("weiter", "Continue to Instructions")
        .cssContainer({"margin-top":"1em", "margin-bottom":"1em"})
        .print()
        // Check for participant ID and age input
        .wait(
             newFunction('dummy', ()=>true).test.is(true)
            // ID
            .and( getTextInput("input_english").testNot.text("")
                .failure( newText('errorID', "Please input the age at which you began learning English.") ))
            // Age
            .and( getTextInput("input_age").test.text(/^\d+$/)
                .failure( newText('errorage', "Please input your age."), 
                          getTextInput("input_age").text("")))  
        )
    ,
    // Store the texts from inputs into the Var elements
    //getVar("ID")     .set( getTextInput("input_ID") ),
    getVar("ENGLISH") .set( getTextInput("input_english") ),
    getVar("LAND")   .set( getTextInput("land") ),
    getVar("NATIVE") .set( getTextInput("input_native") ),
    getVar("AGE")    .set( getTextInput("input_age") ),
    getVar("GENDER") .set( getTextInput("input_gender") ),
    getVar("HAND")   .set( getScale("input_hand") )
);

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Instructions
newTrial("instructions",
    newHtml("instructions_text", "instructions.html")
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .print()
        ,
    newButton("go_to_exercise", "Start Practice")
        .cssContainer({"margin":"1em"})
        .print()
        .wait()
);

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Exercise
Template("exercise.csv", row =>
  newTrial("exercise",
           newPrimer(),
           // Dashed sentence. Segmentation is marked by "*"
           newController("SelfPacedReadingParadigmSentence", {s : row.SENTENCE, splitRegex: /\*/})
           .center()
           .print()
           .log()
           .wait()
           .remove(),
           askExerciseQuestion(row))
    .log( "item"      , row.ITEM)
    .log( "condition" , row.CONDITION)
);


//start experiment window
newTrial( "start_experiment" ,
    newText("<h2>Now you will begin the study.</h2><p>You will only be given feedback for an incorrect answer.</p>")
        .print()
    ,
    newButton("go_to_experiment", "Start experiment")
        .print()
        .wait()
);
    
// Experimental trial: this template gets sentences of the csv experiment.csv; it splits them at the character *
Template("experiment.csv", row =>
    newTrial( "experiment-"+row.TYPE,
              newPrimer(),
           // Dashed sentence. Segmentation is marked by "*"
           newController("SelfPacedReadingParadigmSentence", {s : row.SENTENCE, splitRegex: /\*/})
           .center()
           .print()
           .log()
           .wait()
           .remove(),
           askTrialQuestion(row))
    .log( "list"      , row.LIST)
    .log( "item"      , row.ITEM)
    .log( "condition" , row.CONDITION)
    .log( "type"      , row.TYPE)
    .log( "starten"     , row.STARTEN)
    .log( "enden"       , row.ENDEN)
    );
    
// Final screen: explanation of the goal
newTrial("end",
    newText("<div class='fancy'><h2>Thank you for your participation in our study!</h2></div><div class='fancy'><em>")
        .cssContainer({"margin-top":"1em", "margin-bottom":"1em"})
        .print()
    ,

    newVar("computedAccuracy").set(getVar("ACCURACY")).set(v=>Math.round(v.filter(a=>a===true).length/v.length*100)),
    newText("accuracy").text(getVar("computedAccuracy"))
    ,
    //newText("So viel Prozent der Fragen haben Sie richtig beantwortet: ")
        //.after(getText("accuracy"))
        //.print()
    //,
    //newHtml("explain", "end.html")
    //    .print()
    //,
    // Trick: stay on this trial forever (until tab is closed)
    newButton().wait()
)
.setOption("countsForProgressBar",false);