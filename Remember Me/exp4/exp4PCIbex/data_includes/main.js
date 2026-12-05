PennController.ResetPrefix(null)

Header(
   // void
)
.log( "PROLIFIC_ID" , GetURLParameter("id") )

//uncomment before publishing experiment
DebugOff();

SetCounter("counter");

//define the sequence of the experiment
Sequence("counter",
    "welcome",
    "demographics",
    "instructions",
    "accept-instruct",
    "rate-instruct",
    "practice-start",
    sepWith("sep","practice"),
    "practice-end",
    sepWith("sep", shuffle(randomize("targets"))),
    "debriefing",
    "send",
    "final",
    "completion_screen"
)


//load welcome screen file
newTrial("welcome",
    newHtml("welcome_form", "welcome.html") //displays an html file
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .checkboxWarning("Check the consent box before proceeding")
        .center()
        .print()
        .log()
    ,
    newButton("continue", "Continue")
        //.center()
        .print()
        .cssContainer({"margin-bottom":"2em","margin-top":"2em"})
        .wait(getHtml("welcome_form").test.complete()
                  .failure(getHtml("welcome_form").warn()) //waits for button press to procede but doesn't if consent box wasn't checked
        )
)

//load instruction file
newTrial("instructions",
    newHtml("instructions", "instruction.html")
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .center()
        .log()
        .print()
    ,
    newTimer(20).start().wait() 
    ,
    newFunction( ()=>window.scrollTo(0,0) ).call() //fixes issue of htmls being displayed from the bottom of the page
    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em","margin-top":"2em"})
        .wait(getHtml("instructions").test.complete()
            .failure(getHtml("instructions").warn())
        )
)

//load acceptability instruction file
newTrial("accept-instruct",
    newHtml("accept-instruct", "acceptability-instruction.html")
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .center()
        .log()
        .print()
    ,
    newTimer(20).start().wait() 
    ,
    newFunction( ()=>window.scrollTo(0,0) ).call() //fixes issue of htmls being displayed from the bottom of the page
    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em","margin-top":"2em"})
        .wait(getHtml("accept-instruct").test.complete()
            .failure(getHtml("accept-instruct").warn())
        )
)

//load rating instructions file
newTrial("rate-instruct",
    newHtml("rate-instruct", "rating-instruction.html")
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .center()
        .log()
        .print()
    ,
    newTimer(20).start().wait() 
    ,
    newFunction( ()=>window.scrollTo(0,0) ).call() //fixes issue of htmls being displayed from the bottom of the page
    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em","margin-top":"2em"})
        .wait(getHtml("rate-instruct").test.complete()
            .failure(getHtml("rate-instruct").warn())
        )
)

//load demographic file
newTrial("demographics",
    newHtml("demographics_form", "intro_demographic.html")
        .cssContainer({
        "display": "flex",
        "justify-content": "center"})
        .center()
        .print()
        .log()
    ,
    newTimer(20).start().wait() 
    ,
    newFunction( ()=>window.scrollTo(0,0) ).call() 
    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em", "margin-top":"2em"})
        .wait(getHtml("demographics_form").test.complete()
            .failure(getHtml("demographics_form").warn())
        )
)

// Create introduction to practice items
newTrial("practice-start"
    ,
    newText("practice-start", "Let's start with a couple of practice sentences.")    
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em"})

    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .wait()

)

// define a separator which appears between each item in the experiment
newTrial("sep",

    newController("Separator",{transfer:"keypress", ignoreFailure:true})
        .print("center at 50%" , "center at 50%")
        .wait()

)

//define the self-paced reading controller which reads the items in the practice.csv file
Template("practice.csv" ,
    // Row will iteratively point to every row in myTable.csv
  row => newTrial("practice",
  
    newText("fix-a", "+")
	    .css("font-size","80px")
	    .print("center at 50%" , "center at 50%"),
	    
	newTimer(750).start().wait(),
	
	clear(),
  
    newController("DashedAcceptabilityJudgment", 
        {s: row.sentence, 
        q: "",
        as: ["Acceptable", "Unacceptable"],
        instructions: "Press 'F' for the box on the left, press 'J' for the box on the right.",
        presentHorizontally:"true",
        randomOrder: ["F", "J"],
        mode: "speeded acceptability",
        display: "in place",
        blankText: '+',
		wordTime: 300,
		wordPauseTime: 100,
		timeout: 3000
        })
        .print("center at 50%" , "center at 50%")
        .log()
        .wait()
        .remove(),
        
    newTimer("practiceConfidencePause", 200)
    .start()
    .wait(),
        
    // Second question: confidence judgment
    newController("Question",
      {
        q: "How confident are you in your judgement?",
        as: [
          ["F", "Very confident"],
          ["B", "Somewhat confident"],
          ["J", "Not confident"]
        ],
        presentHorizontally: true,
        randomOrder: false,
        instructions: "Press F for Very confident, B for Somewhat confident, or J for Not confident."
      })
      .print("center at 50%", "center at 50%")
      .log()
      .wait()
      .remove()

  )
)

// create a conclusion to practice + introduction to the experimental items
newTrial("practice-end"
    ,
    newText("practice-end", "This is the end of the practice session. The experiment will begin now.")    
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em"})
    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .wait()

)

//define the self-paced reading controller which reads the items in the targets.csv file
//latin square by "group"
//define the self-paced reading controller which reads the items in the targets.csv file
Template("targets.csv",
  row => newTrial("targets",

    newText("fix-a", "+")
      .css("font-size", "80px")
      .print("center at 50%", "center at 50%"),

    newTimer(750).start().wait(),

    clear(),

    // First question: acceptability judgment
    newController("DashedAcceptabilityJudgment",
      {
        s: row.sentence,
        q: "",
        as: ["Acceptable", "Unacceptable"],
        instructions: "Press 'F' for the box on the left, press 'J' for the box on the right.",
        presentHorizontally: true,
        randomOrder: ["F", "J"],
        mode: "speeded acceptability",
        display: "in place",
        blankText: '+',
        wordTime: 300,
        wordPauseTime: 100,
        timeout: 3000
      })
      .print("center at 50%", "center at 50%")
      .log()
      .wait()
      .remove(),
     
    newTimer("confidencePause", 200)
    .start()
    .wait(),

    // Second question: confidence judgment
    newController("Question",
      {
        q: "How confident are you in your choice?",
        as: [
          ["F", "Very confident"],
          ["B", "Somewhat confident"],
          ["J", "Not confident"]
        ],
        presentHorizontally: true,
        randomOrder: false,
        instructions: "Press F for Very confident, B for Somewhat confident, or J for Not confident."
      })
      .print("center at 50%", "center at 50%")
      .log()
      .wait()
      .remove()

  )

  // Log information about the trials
  .log("item", row.item)
  .log("condition", row.condition)
  .log("plaus", row.plaus)
  .log("dis", row.dis)
  .log("foc", row.foc)

)


// Send results manually
SendResults("send");

//debriefing
newTrial("debriefing",
    newHtml("debriefing_form", "debrief.html")
        .cssContainer({"width":"720px"})
        .center()
        .log()
        .print()
    ,
    newButton("continue", "Continue")
        .center()
        .print()
        .wait(getHtml("debriefing_form").test.complete()
            .failure(getHtml("debriefing_form").warn())
        )
)

//prolific redirect
newTrial( "final" ,
    newText("<p>Thank you for your participation!</p>")
        .center()
        .print()
    ,
    newText("<p><a href='https://app.prolific.com/submissions/complete?cc=C63FP6PL'"+ GetURLParameter("id")+"' target='_blank'>Click here to confirm your participation on Prolific.</a></p> <p>This is a necessary step in order for you to receive participation credit!</p>")
        .center()
        .print()
    ,
    newButton("void")
        .wait()
    )



// Completion screen
newTrial("completion_screen",
    newText("thanks", "Thank you for participating!")
        .center()
        .print()
        .cssContainer({"margin-bottom":"2em"})

    ,
    newButton("end experiement", "End")
        .center()
        .print()
        .wait()
)

;