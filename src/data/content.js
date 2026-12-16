

const OCW = "https://ocw.mit.edu/courses/"

const COURSES = [
  // ═══ COMPUTER SCIENCE ═══
  { id:"c0",  subject:"Comp Sci",          institution:"MIT",            code:"MIT 6.042J",    name:"Mathematics for Computer Science",                               source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.042J+Mathematics+for+Computer+Science,+Fall+2010",                lectures:"25/25", priority:"A", status:0 },
  { id:"c1",  subject:"Comp Sci",          institution:"MIT",            code:"MIT 6.041",     name:"Probability Systems Analysis and Applied Probability",           source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.041SC+Probabilistic+Systems+Analysis+and+Applied+Probability,+Fall+2013", lectures:"0/25",  priority:"A", status:0 },
  { id:"c2",  subject:"Comp Sci",          institution:"MIT",            code:"MIT 6.0002",    name:"Introduction to Computational Thinking and Data Science",         source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=Introduction+to+computational+thinking+and+data+sci",                                       lectures:"0/?",   priority:"A", status:0 },
  { id:"c3",  subject:"Comp Sci",          institution:"IIT",            code:"MCS202",        name:"Computer Organisation",                                          source:"NPTEL",    link:"https://www.youtube.com/results?search_query=Computer+Sc+-+Computer+Organization",                                           lectures:"4/33",  priority:"A", status:0 },
  { id:"c4",  subject:"Comp Sci",          institution:"Carnegie Mellon",code:"447/MCS202",    name:"Computer Architecture",                                          source:"Others",   link:"https://www.youtube.com/playlist?list=PL5PHm2jkkXmi5CxxI7b3JCL1TWybTDtKq",                                                  lectures:"1/39",  priority:"A", status:0 },
  { id:"c5",  subject:"Comp Sci",          institution:"MIT",            code:"MIT 18.086",    name:"Mathematical Methods for Engineers",                             source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+18.086+Mathematical+methods+for+engineers",                                              lectures:"0/?",   priority:"B", status:0 },
  { id:"c6",  subject:"Comp Sci",          institution:"MIT",            code:"MIT 18.S191",   name:"Introduction to Computational Thinking",                         source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=Introduction+to+computational+thinking",                                                      lectures:"0/?",   priority:"B", status:0 },
  { id:"c7",  subject:"Comp Sci",          institution:"Stanford",       code:"CS 109",        name:"Introduction to Probability for Computer Scientists",            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS109+Introduction+to+Probability+for+Computer+Scientists+2022+Chris+Piech", lectures:"0/29",  priority:"A", status:0 },
  { id:"c8",  subject:"Comp Sci",          institution:"Stanford",       code:"CS 110",        name:"Principles of Computer Systems",                                 source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS110+Principles+of+Computer+Systems",                               lectures:"0/?",   priority:"B", status:0 },
  { id:"c9",  subject:"Comp Sci",          institution:"Stanford",       code:"CS 149",        name:"Parallel Computing",                                             source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS149+Parallel+Computing+2023",                                        lectures:"0/19",  priority:"B", status:0 },
  { id:"c10", subject:"Comp Sci",          institution:"Stanford",       code:"CS 224",        name:"Advanced Algorithms",                                            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Advanced+Algorithms+COMPSCI+224",                                              lectures:"0/25",  priority:"A", status:0 },
  { id:"c11", subject:"Comp Sci",          institution:"Stanford",       code:"CS 154",        name:"Introduction to Theory of Computation",                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=CS154+Stanford+Introduction+to+the+Theory+of+Computing",                     lectures:"0/41",  priority:"B", status:0 },
  { id:"c12", subject:"Comp Sci",          institution:"Stanford",       code:"CS 162",        name:"Operating Systems and Systems Programming",                       source:"Youtube",  link:"https://www.youtube.com/results?search_query=CS+162+Operating+Systems+and+Systems+Programming+Berkeley",                  lectures:"0/27",  priority:"B", status:0 },
  { id:"c13", subject:"Comp Sci",          institution:"Stanford",       code:"CS 364A",       name:"Algorithmic Game Theory",                                        source:"Youtube",  link:"https://www.youtube.com/results?search_query=Algorithmic+Game+Theory+Stanford+CS364A+Fall+2013",                          lectures:"6/20",  priority:"A", status:0 },
  { id:"c14", subject:"Comp Sci",          institution:"MIT",            code:"MIT 16.842",    name:"Fundamentals of Systems Engineering",                            source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+16.842+Fundamentals+of+Systems+Engineering+Fall+2015",                  lectures:"0/12",  priority:"C", status:0 },
  { id:"c15", subject:"Comp Sci",          institution:"MIT",            code:"MIT 6.172",     name:"Performance Engineering of Software Systems",                    source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.172+Performance+Engineering+of+Software+Systems+Fall+2018",           lectures:"0/23",  priority:"A", status:0 },
  { id:"c16", subject:"Comp Sci",          institution:"MIT",            code:"MIT 6.824",     name:"Distributed Systems",                                            source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.824+Distributed+Systems+Spring+2020",                                   lectures:"0/20",  priority:"A", status:0 },
  { id:"c17", subject:"Comp Sci",          institution:"Others",         code:"Oxford",        name:"Information Theory (Oxford)",                                    source:"Youtube",  link:"https://www.youtube.com/results?search_query=Student+Lectures+Information+Theory+Oxford",                                   lectures:"0/8",   priority:"B", status:0 },
  { id:"c18", subject:"Comp Sci",          institution:"Others",         code:"Harvard",       name:"Information Theory (Harvard 2022)",                              source:"Youtube",  link:"https://www.youtube.com/results?search_query=Information+Theory+Harvard+2022+full+course",                                 lectures:"0/19",  priority:"B", status:0 },
  { id:"c19", subject:"Comp Sci",          institution:"Others",         code:"NPTEL",         name:"Randomised Algorithms",                                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=Randomized+Algorithms+NPTEL",                                                   lectures:"0/41",  priority:"B", status:0 },
  { id:"c20", subject:"Comp Sci",          institution:"NPTEL",          code:"NPTEL",         name:"Optimization",                                                   source:"Youtube",  link:"https://www.youtube.com/results?search_query=NOC+NPTEL+Optimization",                                                        lectures:"0/60",  priority:"A", status:0 },
  { id:"c21", subject:"Comp Sci",          institution:"Others",         code:"Meta",          name:"Database Engineering Complete Course",                            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Database+Engineering+Complete+Course+DBMS",                                   lectures:"0/?",   priority:"B", status:0 },
  { id:"c22", subject:"Comp Sci",          institution:"FreeCodeCamp",   code:"cs4320",        name:"Database Management Systems (Cornell / FCC)",                    source:"Youtube",  link:"https://www.youtube.com/results?search_query=Database+Systems+Cornell+University+Course+SQL+NoSQL+Large-Scale+Data+Analysis", lectures:"0/17",  priority:"B", status:0 },
  { id:"c23", subject:"Comp Sci",          institution:"MIT",            code:"MIT 6.441",     name:"Information Theory",                                             source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+6.441+information+theory",                                                                lectures:"0/23",  priority:"B", status:0 },

  // ═══ MACHINE LEARNING ═══
  { id:"ml0", subject:"Machine Learning",  institution:"MIT",            code:"MIT 6.034",     name:"Artificial Intelligence",                                        source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.034+Artificial+Intelligence+Fall+2010",                                 lectures:"0/30",  priority:"A", status:0 },
  { id:"ml1", subject:"Machine Learning",  institution:"MIT",            code:"MIT 6.S191",    name:"Introduction to Deep Learning",                                  source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.S191+Introduction+to+Deep+Learning",                                   lectures:"0/80",  priority:"A", status:0 },
  { id:"ml2", subject:"Machine Learning",  institution:"MIT",            code:"MIT 6.s866",    name:"Machine Learning for Healthcare",                                source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.S897+Machine+Learning+for+Healthcare+Spring+2019",                    lectures:"0/25",  priority:"B", status:0 },
  { id:"ml3", subject:"Machine Learning",  institution:"MIT",            code:"MIT 6.867",     name:"Machine Learning (MIT)",                                         source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+6.867+machine+learning",                                                                  lectures:"0/24",  priority:"A", status:0 },
  { id:"ml4", subject:"Machine Learning",  institution:"Stanford",       code:"CS 221",        name:"Artificial Intelligence: Principles and Techniques",              source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS221+Artificial+Intelligence+Principles+and+Techniques+Autumn+2019", lectures:"0/19",  priority:"A", status:0 },
  { id:"ml5", subject:"Machine Learning",  institution:"Stanford",       code:"CS 229",        name:"Machine Learning (Andrew Ng 2018)",                              source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS229+Machine+Learning+Full+Course+Andrew+Ng+Autumn+2018",           lectures:"0/20",  priority:"A", status:0 },
  { id:"ml6", subject:"Machine Learning",  institution:"Stanford",       code:"CS 234",        name:"Reinforcement Learning",                                         source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS234+Reinforcement+Learning+Spring+2024+Emma+Brunskill",            lectures:"0/16",  priority:"A", status:0 },
  { id:"ml7", subject:"Machine Learning",  institution:"Coursera",       code:"Coursera",      name:"Machine Learning and Reinforcement Learning in Finance",          source:"Coursera", link:"https://www.coursera.org/search?query=machine+learning+reinforcement+learning+finance",                                     lectures:"0/?",   priority:"A", status:0 },
  { id:"ml8", subject:"Machine Learning",  institution:"MIT",            code:"MIT 9.13",      name:"The Human Brain",                                                source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+9.13+The+Human+Brain+Spring+2019",                                        lectures:"0/17",  priority:"C", status:0 },
  { id:"ml9", subject:"Machine Learning",  institution:"MIT",            code:"MIT 9.40",      name:"Introduction to Neural Computation",                             source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+9.40+Introduction+to+Neural+Computation+Spring+2018",                    lectures:"0/20",  priority:"B", status:0 },
  { id:"ml10",subject:"Machine Learning",  institution:"MIT",            code:"MIT",           name:"Liquid Neural Networks (LNN)",                                   source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=Drones+navigate+unseen+environments+with+liquid+neural+networks",            lectures:"0/?",   priority:"C", status:0 },
  { id:"ml11",subject:"Machine Learning",  institution:"Stanford",       code:"CS 224N",       name:"NLP with Deep Learning",                                         source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stanford+CS224N+Natural+Language+Processing+with+Deep+Learning+2023",         lectures:"0/23",  priority:"B", status:0 },
  { id:"ml12",subject:"Machine Learning",  institution:"Stanford",       code:"CS 231n",       name:"Convolutional Neural Networks for Visual Recognition",            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Lecture+Collection+Convolutional+Neural+Networks+for+Visual+Recognition+Spring+2017", lectures:"0/16", priority:"B", status:0 },

  // ═══ PROGRAMMING ═══
  { id:"p0",  subject:"Programming",       institution:"MIT",            code:"MIT 6.100L",    name:"Introduction to CS and Programming with Python",                 source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.100L+Introduction+to+CS+and+Programming+using+Python+Fall+2022",    lectures:"1/23",  priority:"A", status:0 },
  { id:"p1",  subject:"Programming",       institution:"MIT",            code:"MIT 6.046J",    name:"Design and Analysis of Algorithms",                              source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.046J+Design+and+Analysis+of+Algorithms+Spring+2015",                lectures:"0/34",  priority:"A", status:0 },
  { id:"p2",  subject:"Programming",       institution:"MIT",            code:"MIT 6.006",     name:"Introduction to Algorithms",                                     source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.006+Introduction+to+Algorithms+Spring+2020",                          lectures:"10/32", priority:"A", status:0 },
  { id:"p3",  subject:"Programming",       institution:"MIT",            code:"MIT 6.033",     name:"Computer Systems Engineering",                                   source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.033+Computer+System+Engineering+Spring+2005",                        lectures:"0/22",  priority:"B", status:0 },
  { id:"p4",  subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"C and Objective-C",                                              source:"Youtube",  link:"https://www.youtube.com/results?search_query=FreeCodeCamp+C+Objective+C",                                                  lectures:"0/3",   priority:"B", status:0 },
  { id:"p5",  subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"C++ Programming – Beginner to Advanced",                         source:"Youtube",  link:"https://www.youtube.com/results?search_query=C+++Programming+Course+Beginner+to+Advanced+FreeCodeCamp",                  lectures:"0/3",   priority:"A", status:0 },
  { id:"p6",  subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"Python for Beginners – Full Course",                             source:"Youtube",  link:"https://www.youtube.com/results?search_query=Python+for+Beginners+Full+Course+Programming+Tutorial+FreeCodeCamp",     lectures:"0/?",   priority:"A", status:0 },
  { id:"p7",  subject:"Programming",       institution:"Olivestem",      code:"x86/NASM",      name:"x86 Assembly with NASM",                                         source:"Youtube",  link:"https://www.youtube.com/results?search_query=x86+Assembly+with+NASM",                                                       lectures:"0/?",   priority:"B", status:0 },
  { id:"p8",  subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"Java – Full Tutorial for Beginners",                             source:"Youtube",  link:"https://www.youtube.com/results?search_query=Learn+Java+8+Full+Tutorial+for+Beginners",                                   lectures:"0/?",   priority:"B", status:0 },
  { id:"p9",  subject:"Programming",       institution:"Others",         code:"Advanced Java", name:"Advanced Java for Beginners",                                    source:"Youtube",  link:"https://www.youtube.com/results?search_query=Advanced+Java+for+Beginners+Complete+Java+Programming+Course+10+Hours",  lectures:"0/?",   priority:"B", status:0 },
  { id:"p10", subject:"Programming",       institution:"Others",         code:"OCaml",         name:"OCaml Programming: Correct + Efficient + Beautiful",             source:"Youtube",  link:"https://www.youtube.com/results?search_query=OCaml+Programming+Correct+Efficient+Beautiful",                             lectures:"0/?",   priority:"A", status:0 },
  { id:"p11", subject:"Programming",       institution:"Others",         code:"HTB",           name:"Linux (HTB)",                                                    source:"HTB",      link:"https://www.hackthebox.com",                                                                                                 lectures:"0/?",   priority:"B", status:0 },
  { id:"p12", subject:"Programming",       institution:"Others",         code:"HTB",           name:"Windows (HTB)",                                                  source:"HTB",      link:"https://www.hackthebox.com",                                                                                                 lectures:"0/?",   priority:"C", status:0 },
  { id:"p13", subject:"Programming",       institution:"Others",         code:"C++ Finance",   name:"C++ for Finance",                                                source:"Youtube",  link:"https://www.youtube.com/results?search_query=C+++for+finance",                                                              lectures:"0/?",   priority:"A", status:0 },
  { id:"p14", subject:"Programming",       institution:"Others",         code:"Core C++",      name:"Core C++ for HFT",                                               source:"Youtube",  link:"https://www.youtube.com/results?search_query=Core+C+++2024",                                                               lectures:"0/?",   priority:"A", status:0 },
  { id:"p15", subject:"Programming",       institution:"Others",         code:"Low Latency",   name:"Low Latency Systems in C++",                                     source:"Youtube",  link:"https://www.youtube.com/results?search_query=Trading+at+light+speed+designing+low+latency+systems+in+C+++David+Gross+Meeting+C+++2022", lectures:"0/?", priority:"A", status:0 },
  { id:"p16", subject:"Programming",       institution:"Others",         code:"Low Latency MD","name":"Low Latency Market Data",                                       source:"Youtube",  link:"https://www.youtube.com/results?search_query=Low+Latency+Market+Data",                                                    lectures:"0/?",   priority:"A", status:0 },
  { id:"p17", subject:"Programming",       institution:"Others",         code:"Trading Sys",   name:"Building Low Latency Trading Systems",                           source:"Youtube",  link:"https://www.youtube.com/results?search_query=Building+Low+Latency+Trading+Systems",                                      lectures:"0/?",   priority:"A", status:0 },
  { id:"p18", subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"PyTorch for Deep Learning & ML – Full Course",                   source:"Youtube",  link:"https://www.youtube.com/results?search_query=PyTorch+for+Deep+Learning+Machine+Learning+Full+Course+FreeCodeCamp",     lectures:"0/?",   priority:"A", status:0 },
  { id:"p19", subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"TensorFlow 2.0 Complete Course",                                 source:"Youtube",  link:"https://www.youtube.com/results?search_query=TensorFlow+2.0+Complete+Course+Python+Neural+Networks+for+Beginners+Tutorial", lectures:"0/?", priority:"A", status:0 },
  { id:"p20", subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"Python for Data Science – Full Course",                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=Learn+Python+for+Data+Science+Full+Course+for+Beginners",                  lectures:"0/?",   priority:"A", status:0 },
  { id:"p21", subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"API Development (Full Course)",                                  source:"Youtube",  link:"https://www.youtube.com/watch?v=WXsD0ZgxjRw",                                                                            lectures:"0/?",   priority:"B", status:0 },
  { id:"p22", subject:"Programming",       institution:"FreeCodeCamp",   code:"FreeCodeCamp",  name:"Generative AI for Developers – Comprehensive Course",             source:"Youtube",  link:"https://www.youtube.com/results?search_query=Generative+AI+for+Developers+Comprehensive+Course+FreeCodeCamp",          lectures:"0/?",   priority:"B", status:0 },
  { id:"p23", subject:"Programming",       institution:"Others",         code:"Julia",         name:"Julia for Nervous Beginners",                                    source:"Youtube",  link:"https://www.youtube.com/results?search_query=Julia+Programming+For+Nervous+Beginners",                                   lectures:"0/25",  priority:"B", status:0 },
  { id:"p24", subject:"Programming",       institution:"Others",         code:"Julia Finance", name:"Introduction to Financial Simulation in Julia",                  source:"Youtube",  link:"https://www.youtube.com/results?search_query=Introducing+a+financial+simulation+ecosystem+in+Julia+Aaron+Wheeler+JuliaCon+2023", lectures:"0/?", priority:"B", status:0 },

  // ═══ MATHEMATICS ═══
  { id:"m0",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.01",     name:"Single Variable Calculus",                                       source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.01+Single+Variable+Calculus+Fall+2006",                               lectures:" 1/35", priority:"A", status:0 },
  { id:"m1",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.02",     name:"Multivariable Calculus",                                         source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.02+Multivariable+Calculus+Fall+2007",                               lectures:"0/35",  priority:"A", status:0 },
  { id:"m2",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.03",     name:"Differential Equations",                                         source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.03+Differential+Equations+Spring+2006",                             lectures:"0/33",  priority:"A", status:0 },
  { id:"m3",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.05",     name:"Introduction to Probability and Statistics",                     source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+18.05+probability+statistics",                                                          lectures:"0/?",   priority:"A", status:0 },
  { id:"m4",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.06",     name:"Linear Algebra",                                                 source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.06SC+Linear+Algebra+Fall+2011",                                     lectures:"70/70", priority:"A", status:0 },
  { id:"m5",  subject:"Mathematics",       institution:"MIT",            code:"MIT",           name:"Discrete Mathematics",                                           source:"Youtube",  link:"https://www.youtube.com/results?search_query=Discrete+Mathematics+Full+Course",                                          lectures:"0/?",   priority:"A", status:0 },
  { id:"m6",  subject:"Mathematics",       institution:"MIT",            code:"MIT 6.262",     name:"Discrete Stochastic Processes",                                  source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+6.262+Discrete+Stochastic+Processes+Spring+2011",                     lectures:"0/25",  priority:"A", status:0 },
  { id:"m7",  subject:"Mathematics",       institution:"NPTEL",          code:"NPTEL",         name:"Theory of Probability and Applications",                         source:"Youtube",  link:"https://www.youtube.com/results?search_query=Mathematics+Probability+Theory+and+Applications+NPTEL",                    lectures:"0/40",  priority:"A", status:0 },
  { id:"m8",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.175",    name:"Theory of Probability",                                          source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+18.175+theory+of+probability",                                                          lectures:"0/?",   priority:"A", status:0 },
  { id:"m9",  subject:"Mathematics",       institution:"MIT",            code:"MIT 18.065",    name:"Matrix Methods in Data Analysis, Signal Processing and ML",      source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.065+Matrix+Methods+in+Data+Analysis+Signal+Processing+Machine+Learning+Spring+2018", lectures:"0/36", priority:"A", status:0 },
  { id:"m10", subject:"Mathematics",       institution:"NPTEL",          code:"NPTEL",         name:"Nonlinear Programming",                                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=Nonlinear+Programming+Prof+S.K.+Gupta+NPTEL",                               lectures:"0/20",  priority:"B", status:0 },
  { id:"m11", subject:"Mathematics",       institution:"MIT",            code:"MIT 6.252J",    name:"Nonlinear Programming (MIT)",                                    source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+6.252J+nonlinear+programming",                                                          lectures:"0/?",   priority:"B", status:0 },
  { id:"m12", subject:"Mathematics",       institution:"Others",         code:"Harvard 110",   name:"Probability and Distributions (Statistics 110)",                 source:"Youtube",  link:"https://www.youtube.com/results?search_query=Statistics+110+Probability+Harvard",                                        lectures:"14/35", priority:"A", status:0 },
  { id:"m13", subject:"Mathematics",       institution:"Others",         code:"Stoch Calc",    name:"Stochastic Calculus",                                            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Stochastic+Calculus+probability+and+stochastics+for+finance",              lectures:"0/20",  priority:"A", status:0 },
  { id:"m14", subject:"Mathematics",       institution:"Others",         code:"Fractals",      name:"Introduction to Fractals",                                       source:"Youtube",  link:"https://www.youtube.com/results?search_query=Introduction+to+Fractals+Rivers+Eddie+Woo",                               lectures:"0/8",   priority:"C", status:0 },
  { id:"m15", subject:"Mathematics",       institution:"Others",         code:"Math Model",    name:"Mathematical Modelling and Simulation",                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=Mathematical+Modeling+and+Simulation",                                      lectures:"0/28",  priority:"B", status:0 },
  { id:"m16", subject:"Mathematics",       institution:"Others",         code:"Math Model 2",  name:"Mathematical Modelling (Tutor Wizard)",                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=Mathematical+Modeling+Tutor+Wizard",                                       lectures:"0/12",  priority:"B", status:0 },
  { id:"m17", subject:"Mathematics",       institution:"Others",         code:"EE230",         name:"Probability and Random Variables (EE230)",                       source:"Youtube",  link:"https://www.youtube.com/results?search_query=EE230+Probability+and+Random+Variables",                                   lectures:"0/40",  priority:"A", status:0 },
  { id:"m18", subject:"Mathematics",       institution:"MIT",            code:"MIT 18.440",    name:"Probability and Random Variables (MIT)",                         source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+18.440+probability+random+variables",                                                  lectures:"0/?",   priority:"A", status:0 },
  { id:"m19", subject:"Mathematics",       institution:"MIT",            code:"MIT 15.S50",    name:"Poker Theory and Analysis IAP",                                  source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+15.S50+Poker+Theory+and+Analysis+IAP+2015",                           lectures:"0/8",   priority:"B", status:0 },
  { id:"m20", subject:"Mathematics",       institution:"MIT",            code:"MIT 18.102",    name:"Functional Analysis",                                            source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.102+Introduction+to+Functional+Analysis+Spring+2021",              lectures:"0/23",  priority:"B", status:0 },
  { id:"m21", subject:"Mathematics",       institution:"Stanford",       code:"EE 261",        name:"Fourier Transform and Applications",                             source:"Youtube",  link:"https://www.youtube.com/results?search_query=Lecture+Collection+Fourier+Transforms+and+Applications+Stanford",          lectures:"0/30",  priority:"B", status:0 },
  { id:"m22", subject:"Mathematics",       institution:"NPTEL",          code:"NPTEL",         name:"Introduction to Fourier Analysis (NPTEL)",                       source:"Youtube",  link:"https://www.youtube.com/results?search_query=Introduction+to+Fourier+Analysis+NPTEL",                                   lectures:"0/60",  priority:"B", status:0 },
  { id:"m23", subject:"Mathematics",       institution:"MIT",            code:"MIT 18.103",    name:"Fourier Analysis (MIT)",                                         source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+18.103+Fourier+Analysis",                                                              lectures:"0/?",   priority:"B", status:0 },
  { id:"m24", subject:"Mathematics",       institution:"MIT",            code:"MIT 18.100",    name:"Real Analysis",                                                  source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.100A+Real+Analysis+Fall+2020",                                      lectures:"0/25",  priority:"B", status:0 },
  { id:"m25", subject:"Mathematics",       institution:"MIT",            code:"MIT 18.217",    name:"Graph Theory and Additive Combinatorics",                        source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.217+Graph+Theory+and+Additive+Combinatorics+Fall+2019",            lectures:"0/26",  priority:"B", status:0 },
  { id:"m26", subject:"Mathematics",       institution:"MIT",            code:"MIT 18.650",    name:"Statistics and Applications",                                    source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.650+Statistics+for+Applications+Fall+2016",                        lectures:"0/22",  priority:"A", status:0 },
  { id:"m27", subject:"Mathematics",       institution:"Others",         code:"UCB",           name:"Number Theory (Berkeley Math 115)",                              source:"Youtube",  link:"https://www.youtube.com/results?search_query=Introduction+to+number+theory+Berkeley+Math+115",                         lectures:"0/53",  priority:"C", status:0 },
  { id:"m28", subject:"Mathematics",       institution:"Others",         code:"Real Numbers",  name:"Real Numbers (Jane Street)",                                     source:"Youtube",  link:"https://www.youtube.com/results?search_query=Real+Numbers+Jane+Street",                                                  lectures:"0/16",  priority:"B", status:0 },
  { id:"m29", subject:"Mathematics",       institution:"Others",         code:"Measure Theory","name":"Measure Theory (Masters Programme)",                            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Masters+Program+Measure+Theory+2018",                                      lectures:"0/35",  priority:"B", status:0 },

  // ═══ FINANCE & ECONOMICS ═══
  { id:"f0",  subject:"Finance & Economics",institution:"Yale",           code:"Econ 251",      name:"Financial Theory",                                               source:"Youtube",  link:"https://www.youtube.com/playlist?list=PLEDC55106E0BA18FC",                                                               lectures:"0/26",  priority:"A", status:0 },
  { id:"f1",  subject:"Finance & Economics",institution:"Yale",           code:"Econ 252",      name:"Financial Markets (Robert Shiller)",                             source:"Youtube",  link:"https://www.youtube.com/results?search_query=Financial+Markets+2011+with+Robert+Shiller",                             lectures:"23/23", priority:"A", status:0 },
  { id:"f2",  subject:"Finance & Economics",institution:"Yale",           code:"Econ 159",      name:"Game Theory",                                                    source:"Youtube",  link:"https://www.youtube.com/results?search_query=Game+Theory+Yale+ECON+159",                                               lectures:"24/24", priority:"A", status:0 },
  { id:"f3",  subject:"Finance & Economics",institution:"MIT",            code:"MIT 14.01",     name:"Principles of Microeconomics",                                   source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+14.01+Principles+of+Microeconomics+Fall+2023",                     lectures:"0/26",  priority:"B", status:0 },
  { id:"f4",  subject:"Finance & Economics",institution:"MIT",            code:"MIT 14.02",     name:"Principles of Macroeconomics",                                   source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+14.02+Principles+of+Macroeconomics+Spring+2023",                   lectures:"0/25",  priority:"B", status:0 },
  { id:"f5",  subject:"Finance & Economics",institution:"MIT",            code:"MIT 14.771",    name:"Development Economics",                                          source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+14.771+Development+Economics+Fall+2021",                            lectures:"0/25",  priority:"C", status:0 },
  { id:"f6",  subject:"Finance & Economics",institution:"Others",         code:"NPTEL",         name:"Quantitative Investment Management (NPTEL)",                     source:"Youtube",  link:"https://www.youtube.com/results?search_query=Quantitative+Investment+Management+NPTEL",                              lectures:"0/61",  priority:"A", status:0 },
  { id:"f7",  subject:"Finance & Economics",institution:"Others",         code:"NPTEL",         name:"Quantitative Finance (NPTEL)",                                   source:"Youtube",  link:"https://www.youtube.com/results?search_query=Quantitative+Finance+NPTEL",                                             lectures:"0/52",  priority:"A", status:0 },
  { id:"f8",  subject:"Finance & Economics",institution:"Others",         code:"Damodaran",     name:"Corporate Finance (Damodaran Spring 2025)",                      source:"Youtube",  link:"https://www.youtube.com/results?search_query=Corporate+Finance+Spring+2025+Damodaran",                              lectures:"0/27",  priority:"A", status:0 },
  { id:"f9",  subject:"Finance & Economics",institution:"Coursera",       code:"Coursera",      name:"Financial and Quantitative Modelling",                           source:"Coursera", link:"https://www.coursera.org/search?query=financial+quantitative+modelling",                                               lectures:"0/?",   priority:"A", status:0 },
  { id:"f10", subject:"Finance & Economics",institution:"MIT",            code:"MIT 14.13",     name:"Psychology and Economics",                                       source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+14.13+Psychology+and+Economics+Spring+2020",                       lectures:"0/24",  priority:"B", status:0 },
  { id:"f11", subject:"Finance & Economics",institution:"Coursera",       code:"Coursera",      name:"Accounting 1",                                                   source:"Coursera", link:"https://www.coursera.org/search?query=accounting+1",                                                                    lectures:"0/?",   priority:"B", status:0 },
  { id:"f12", subject:"Finance & Economics",institution:"Coursera",       code:"Coursera",      name:"Accounting 2",                                                   source:"Coursera", link:"https://www.coursera.org/search?query=accounting+2",                                                                    lectures:"0/?",   priority:"B", status:0 },
  { id:"f13", subject:"Finance & Economics",institution:"Coursera",       code:"Coursera",      name:"Financial Engineering and Risk Management",                      source:"Coursera", link:"https://www.coursera.org/search?query=financial+engineering+risk+management",                                         lectures:"0/?",   priority:"A", status:0 },
  { id:"f14", subject:"Finance & Economics",institution:"Others",         code:"Eco 421",       name:"Econometrics (Winter 2011)",                                     source:"Youtube",  link:"https://www.youtube.com/results?search_query=Economics+421+Econometrics+Winter+2011",                               lectures:"0/19",  priority:"A", status:0 },
  { id:"f15", subject:"Finance & Economics",institution:"Others",         code:"Eco 305",       name:"Money and Banking",                                              source:"Youtube",  link:"https://www.youtube.com/results?search_query=ECO+305+Money+and+Banking",                                             lectures:"0/40",  priority:"B", status:0 },
  { id:"f16", subject:"Finance & Economics",institution:"MIT",            code:"MIT 15.401",    name:"Finance Theory I",                                               source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+15.401+Finance+Theory+I+Fall+2008",                               lectures:"0/20",  priority:"A", status:0 },
  { id:"f17", subject:"Finance & Economics",institution:"MIT",            code:"MIT 15.414",    name:"Financial Management",                                           source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+15.414+financial+management",                                                       lectures:"0/?",   priority:"B", status:0 },
  { id:"f18", subject:"Finance & Economics",institution:"MIT",            code:"MIT 18.S096",   name:"Topics in Mathematics with Applications in Finance",             source:"MIT OCW",  link:"https://www.youtube.com/results?search_query=MIT+18.S096+Topics+in+Mathematics+with+Applications+in+Finance",     lectures:"0/24",  priority:"A", status:0 },
  { id:"f19", subject:"Finance & Economics",institution:"Others",         code:"NPTEL",         name:"Financial Statements Analysis and Reporting",                    source:"Youtube",  link:"https://www.youtube.com/results?search_query=Financial+Statement+Analysis+And+Reporting+NPTEL",                    lectures:"0/60",  priority:"B", status:0 },
  { id:"f20", subject:"Finance & Economics",institution:"MIT",            code:"MIT 15.S12",    name:"Blockchain and Money",                                           source:"MIT OCW",  link:"https://ocw.mit.edu/search/?q=MIT+15.S12+blockchain+money",                                                          lectures:"0/24",  priority:"B", status:0 },
  { id:"f21", subject:"Finance & Economics",institution:"Others",         code:"Damodaran",     name:"Valuation Undergraduate (Damodaran Spring 2025)",                source:"Youtube",  link:"https://www.youtube.com/results?search_query=Valuation+Undergraduate+Spring+2025+Damodaran",                       lectures:"0/28",  priority:"A", status:0 },
  { id:"f22", subject:"Finance & Economics",institution:"Others",         code:"NPTEL",         name:"Algorithmic Trading and Portfolio Management (NPTEL)",            source:"Youtube",  link:"https://www.youtube.com/results?search_query=Advanced+Algorithmic+Trading+and+Portfolio+Management+NPTEL",        lectures:"0/28",  priority:"A", status:0 },
  { id:"f23", subject:"Finance & Economics",institution:"Coursera",       code:"Coursera",      name:"Financial Accounting Fundamentals",                              source:"Coursera", link:"https://www.coursera.org/search?query=financial+accounting+fundamentals",                                             lectures:"0/?",   priority:"B", status:0 },
  { id:"f24", subject:"Finance & Economics",institution:"Others",         code:"Eco Applied",   name:"Applied Econometrics (Justin Eloring)",                          source:"Youtube",  link:"https://www.youtube.com/results?search_query=Applied+Econometrics",                                                  lectures:"0/21",  priority:"A", status:0 },
  { id:"f25", subject:"Finance & Economics",institution:"Others",         code:"NPTEL",         name:"Applied Econometrics (NPTEL)",                                   source:"Youtube",  link:"https://www.youtube.com/results?search_query=Applied+Econometrics+NPTEL",                                           lectures:"0/59",  priority:"A", status:0 },
]



// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/competitions.js  (when splitting into separate files)
// Contains: competition events from 2026 Guide doc
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const COMPETITIONS = [
  // OPEN / CONFIRMED
  { id:"comp1", name:"IMC Prosperity 2026", org:"IMC Trading", deadline:"2026-03-15", start:"2026-03-20", end:"2026-04-15", mode:"Online", location:"Global", status:"open", category:"Algo Trading", prize:"$50,000", link:"https://prosperity.imc.com", desc:"Global Python algo trading competition. Manual + automated trading with live leaderboard." },
  { id:"comp2", name:"WorldQuant BRAIN IQC 2026", org:"WorldQuant", deadline:"2026-03-17", start:"2026-03-17", end:"2026-09-30", mode:"Online + In-Person Finals", location:"Global → Singapore", status:"open", category:"ML & Alpha Research", prize:"Cash + Full-Time", link:"https://platform.worldquantbrain.com/iqc", desc:"3-stage team competition. Build alpha models on BRAIN platform. Free to enter. Top teams fly to Singapore." },
  { id:"comp3", name:"Citadel Securities Quant Invitational", org:"Citadel Securities", deadline:"2026-03-06", start:"2026-04-15", end:"2026-04-18", mode:"In-Person", location:"London, UK", status:"open", category:"Quant Research", prize:"$10,000", link:"https://www.citadelsecurities.com/careers/programs-and-events/the-citadel-securities-quant-invitational/", desc:"Invite-only 3-day STEM challenge. Teams of 2 apply statistical techniques to financial datasets." },
  { id:"comp4", name:"Citadel Securities Trading Invitational NYC", org:"Citadel Securities", deadline:"2026-02-27", start:"2026-04-16", end:"2026-04-17", mode:"In-Person", location:"New York City, NY", status:"open", category:"Trading Simulation", prize:"Travel + Prizes", link:"https://www.citadelsecurities.com/careers/programs-and-events/the-trading-invitational/", desc:"First and second-year undergrad trading challenge. Live simulations. Travel & accommodation covered." },
  { id:"comp5", name:"Jane Street AMP 2026", org:"Jane Street", deadline:"2026-03-11", start:"2026-06-29", end:"2026-07-31", mode:"In-Person", location:"New York City, NY", status:"open", category:"Discovery Program", prize:"$5,000 scholarship", link:"https://www.janestreet.com/join-jane-street/programs-and-events/amp/", desc:"6-week program for 2026 HS graduates. Math, CS, probability, algorithmic thinking. Free + scholarship." },
  { id:"comp6", name:"Optiver Career Kickstarter: Tech", org:"Optiver", deadline:"2026-04-01", start:"2026-05-11", end:"2026-05-15", mode:"In-Person", location:"Amsterdam, Netherlands", status:"open", category:"Discovery Program", prize:"Potential Full-Time Offer", link:"https://optiver.com/recruitment-events/career-kickstarter-amsterdam/", desc:"5-day tech track: SWE in trading, low-latency systems. May lead to graduate full-time offer." },
  { id:"comp7", name:"Optiver Career Kickstarter: Trading", org:"Optiver", deadline:"2026-05-01", start:"2026-06-01", end:"2026-06-05", mode:"In-Person", location:"Amsterdam, Netherlands", status:"open", category:"Discovery Program", prize:"Potential Full-Time Offer", link:"https://optiver.com/recruitment-events/career-kickstarter-amsterdam/", desc:"5-day trading track: options pricing, market making, probability, risk management." },
  { id:"comp8", name:"Bank of America APAC Quant Conference", org:"Bank of America", deadline:"N/A", start:"2026-05-20", end:"2026-05-20", mode:"In-Person", location:"APAC (TBA)", status:"open", category:"Conference", prize:"—", link:"https://www.bofasecurities.com", desc:"Industry conference on quant strategies, financial modeling, and research trends in Asia-Pacific." },
  { id:"comp9", name:"Duke FinTech Trading Competition", org:"Duke University", deadline:"2026-01-25", start:"2026-02-01", end:"2026-05-01", mode:"Online + In-Person Finals", location:"Durham, NC", status:"open", category:"Algo Trading", prize:"Recognition + Sponsorships", link:"https://www.dukequant.com/general-7", desc:"3-month paper trading with bracket system. Portfolio management, systematic trading, quant strategy." },
  { id:"comp10", name:"Jane Street JSIP (Software Immersion)", org:"Jane Street", deadline:"2026-02-08", start:"2026-06-15", end:"2026-08-15", mode:"In-Person", location:"New York City, NY", status:"open", category:"Fellowship", prize:"Compensation", link:"https://www.janestreet.com/join-jane-street/programs-and-events/jsip/", desc:"8-week SWE immersion (diversity-focused). OCaml, functional programming, system design." },
  { id:"comp11", name:"Harvard Undergraduate Trading Competition", org:"Harvard HUQT", deadline:"2026-01-25", start:"2026-03-27", end:"2026-03-28", mode:"In-Person", location:"Cambridge, MA", status:"open", category:"Trading Simulation", prize:"$20,000+", link:"https://www.harvarduqt.com/competition", desc:"Interactive trading games: market making, betting, data analysis. Great for beginners. $20k+ prizes." },
  // TBA
  { id:"comp12", name:"UChicago Trading Competition (14th Annual)", org:"UChicago", deadline:"TBA", start:"2026-04-10", end:"2026-04-11", mode:"In-Person", location:"Chicago, IL", status:"tba", category:"Algo Trading", prize:"—", link:"https://tradingcompetition.uchicago.edu", desc:"One of oldest and most prestigious US trading competitions. Algo trading, options, market making." },
  { id:"comp13", name:"Jane Street FTTP (First-Year Program)", org:"Jane Street", deadline:"TBA", start:"2026-03-29", end:"2026-04-01", mode:"In-Person", location:"Hong Kong / NYC / London", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.janestreet.com/join-jane-street/programs-and-events/fttp/", desc:"For first-year undergrads. Interactive classes + mock trading simulation. No prior finance knowledge." },
  { id:"comp14", name:"Akuna Capital Trading Sneak Peek Week", org:"Akuna Capital", deadline:"Spring 2026 TBA", start:"2026-08-01", end:"2026-08-07", mode:"In-Person", location:"Chicago, IL", status:"tba", category:"Options & Market Making", prize:"—", link:"https://akunacapital.com/careers", desc:"Options trading crash course with Akuna traders. Risk management, game theory, optimal decision making." },
  { id:"comp15", name:"Battle of the Quants NYC", org:"Battle of the Quants", deadline:"TBA", start:"2026-04-15", end:"2026-04-15", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Conference", prize:"—", link:"https://www.battleofthequants.com", desc:"Quant finance conference: panels on systematic strategies, ML in finance, risk management." },
  { id:"comp16", name:"Battle of the Quants London", org:"Battle of the Quants", deadline:"TBA", start:"2026-09-15", end:"2026-09-15", mode:"In-Person", location:"London, UK", status:"tba", category:"Conference", prize:"—", link:"https://www.battleofthequants.com", desc:"European quant conference: systematic strategies, global macro quant, alternative data." },
  { id:"comp17", name:"Berkeley Trading Competition", org:"Traders at Berkeley", deadline:"TBA", start:"2026-02-20", end:"2026-02-21", mode:"In-Person", location:"Berkeley, CA", status:"tba", category:"Algo Trading", prize:"$20,000+", link:"https://traders.berkeley.edu/competition.html", desc:"Intercollegiate competition sponsored by Jane Street, Citadel, Optiver. Market making, algo trading." },
  { id:"comp18", name:"Bloomberg Global Trading Challenge", org:"Bloomberg", deadline:"TBA Fall", start:"2026-10-01", end:"2026-11-30", mode:"Online", location:"Global (Bloomberg Terminal)", status:"tba", category:"Portfolio Management", prize:"—", link:"https://www.bloomberg.com/professional/solution/bloomberg-trading-challenge/", desc:"Simulation-based portfolio management using Bloomberg Terminal. Equity research, risk management." },
  { id:"comp19", name:"Bridgewater Investment Immersion: Macro", org:"Bridgewater", deadline:"Rolling TBA", start:"2026-04-01", end:"2026-04-03", mode:"In-Person", location:"Westport, CT", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.bridgewater.com/bridgewater-immersion-macro-investing", desc:"Systematic macro investing: global macro modeling, All Weather strategy, economic principles." },
  { id:"comp20", name:"Bridgewater Rising Fellows Program", org:"Bridgewater", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"Westport, CT", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.bridgewater.com/careers", desc:"Fellowship at Bridgewater. Systematic investment research, macro modeling, economic analysis." },
  { id:"comp21", name:"Citadel Datathon / Data Open", org:"Citadel", deadline:"Multiple 2026", start:"2026-03-01", end:"2026-12-31", mode:"Hybrid", location:"Multiple Regions", status:"tba", category:"ML & Data Science", prize:"$50,000+", link:"https://www.citadel.com/careers/programs-and-events/datathons/", desc:"Large-scale data science competition. ML modeling, feature engineering on financial datasets." },
  { id:"comp22", name:"Citadel Terminal AI Competition", org:"Citadel Securities", deadline:"Open Year-Round", start:"2026-01-01", end:"2026-12-31", mode:"Online", location:"Global", status:"tba", category:"Competitive Programming", prize:"—", link:"https://terminal.c1games.com", desc:"AI strategy game: code algorithms to compete. Reinforcement learning, game theory, adversarial ML." },
  { id:"comp23", name:"CME Group University Trading Challenge", org:"CME Group", deadline:"TBA Jan-Feb", start:"2026-02-01", end:"2026-04-30", mode:"Online", location:"Global", status:"tba", category:"Options & Market Making", prize:"—", link:"https://www.cmegroup.com/education/", desc:"Simulated futures and options trading on CME's platform. Derivatives strategies, risk management." },
  { id:"comp24", name:"Cornell Quant Fund Trading Competition", org:"Cornell Quant Fund", deadline:"TBA Sep", start:"2026-10-14", end:"2026-10-14", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Algo Trading", prize:"$9,000", link:"https://cornellquantfund.org/competition", desc:"Options, crypto, or equities trading challenge at Cornell Tech NYC. Any student eligible." },
  { id:"comp25", name:"Cubist Systematic Strategies Hackathon", org:"Cubist", deadline:"TBA", start:"2026-06-01", end:"2026-06-01", mode:"In-Person", location:"New York City, NY", status:"tba", category:"ML & Data Science", prize:"Employment Opportunities", link:"https://www.point72.com/cubist", desc:"Build models from NYC Open Data. Winners get exclusive employment opportunities with Cubist." },
  { id:"comp26", name:"Cubist Quant Academy", org:"Cubist", deadline:"TBA", start:"2026-07-01", end:"2026-07-05", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.point72.com/cubist", desc:"Quant research academy hosted by Cubist Systematic Strategies. Research pipeline, alpha generation." },
  { id:"comp27", name:"AQR Early Engagement Day", org:"AQR Capital", deadline:"TBA", start:"2026-03-01", end:"2026-03-01", mode:"In-Person", location:"Greenwich, CT", status:"tba", category:"Discovery Program", prize:"Internship Track", link:"https://www.aqr.com/About-Us/Careers", desc:"For 1st and 2nd year undergrads. Learn from AQR senior leadership + inside track to summer internship." },
  { id:"comp28", name:"AQR Quanta Academy", org:"AQR Capital", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"Greenwich, CT", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.aqr.com/About-Us/Careers", desc:"Quantitative research academy at AQR. Factor models, systematic strategies, academic research." },
  { id:"comp29", name:"D.E. Shaw Discovery Fellowship", org:"D.E. Shaw", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.deshaw.com/careers", desc:"Quantitative finance, systematic strategies, computational approaches at D.E. Shaw." },
  { id:"comp30", name:"D.E. Shaw Latitude Fellowship", org:"D.E. Shaw", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.deshaw.com/careers", desc:"Research, quantitative modeling, and systematic investment strategies." },
  { id:"comp31", name:"D.E. Shaw Momentum Fellowship", org:"D.E. Shaw", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.deshaw.com/careers", desc:"Intro program: quantitative trading and systematic investment management at D.E. Shaw." },
  { id:"comp32", name:"D.E. Shaw Nexus Fellowship", org:"D.E. Shaw", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.deshaw.com/careers", desc:"Fellowship at intersection of CS, math, and finance. For mathematically strong candidates." },
  { id:"comp33", name:"Discover Citadel", org:"Citadel", deadline:"TBA", start:"2026-05-01", end:"2026-05-02", mode:"In-Person", location:"NYC + Other Locations", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.citadel.com/careers/programs-and-events/discover-citadel/apply/", desc:"Discovery event: Citadel culture, quant research, trading. Data science, quantitative analysis." },
  { id:"comp34", name:"Discover DRW", org:"DRW", deadline:"TBA", start:"2026-04-01", end:"2026-04-02", mode:"In-Person", location:"Chicago, IL / London", status:"tba", category:"Discovery Program", prize:"—", link:"https://drw.com/careers", desc:"Dynamic 2-day event immersing students in quantitative trading at DRW." },
  { id:"comp35", name:"Flow Traders E-House Day", org:"Flow Traders", deadline:"TBA", start:"2026-04-01", end:"2026-04-01", mode:"Virtual", location:"Online", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.flowtraders.com/careers", desc:"Interactive virtual opportunity to learn about ETFs and Flow's core business strategy." },
  { id:"comp36", name:"Flow Traders Trading Business Course", org:"Flow Traders", deadline:"TBA", start:"2026-05-01", end:"2026-05-03", mode:"In-Person", location:"Amsterdam, Netherlands", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.flowtraders.com/careers", desc:"In-depth trading course at Flow Traders HQ. ETF trading, market making, quantitative strategies." },
  { id:"comp37", name:"Hull Tactical Market Prediction (Kaggle)", org:"Hull Tactical", deadline:"TBA", start:"2026-05-01", end:"2026-06-30", mode:"Online", location:"Global", status:"tba", category:"ML & Data Science", prize:"—", link:"https://www.kaggle.com", desc:"ML competition on financial market prediction. Time-series forecasting with real market data." },
  { id:"comp38", name:"IAQF Paper Competition", org:"IAQF", deadline:"TBA Fall", start:"2025-09-01", end:"2026-05-01", mode:"Online + In-Person Finals", location:"Global", status:"tba", category:"Research", prize:"Cash Prizes", link:"https://iaqf.org", desc:"Academic paper competition on applied quant finance: risk, derivatives, or ML in finance." },
  { id:"comp39", name:"IMC EU Business Course", org:"IMC Trading", deadline:"TBA", start:"2026-05-01", end:"2026-05-03", mode:"In-Person", location:"Amsterdam, Netherlands", status:"tba", category:"Options & Market Making", prize:"—", link:"https://imc.com", desc:"Quant trading principles, market making, and financial strategies by IMC professionals." },
  { id:"comp40", name:"IMC Launchpad (Diversity)", org:"IMC Trading", deadline:"TBA", start:"2026-06-01", end:"2026-06-03", mode:"In-Person", location:"Amsterdam / Chicago", status:"tba", category:"Discovery Program", prize:"—", link:"https://imc.com/careers", desc:"Diversity discovery program: algorithmic trading, market microstructure, systematic finance." },
  { id:"comp41", name:"IMC Trading Competition (UK)", org:"IMC Trading", deadline:"TBA", start:"2026-05-01", end:"2026-05-01", mode:"In-Person", location:"London, UK", status:"tba", category:"Trading Simulation", prize:"—", link:"https://imc.com", desc:"UK trading competition: quant strategies, algorithmic trading, and market making by IMC." },
  { id:"comp42", name:"Jane Street INSIGHT Research Fellowship", org:"Jane Street", deadline:"TBA", start:"2026-06-01", end:"2026-08-31", mode:"In-Person", location:"London, UK (EMEA)", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.janestreet.com/join-jane-street/programs-and-events/insight/", desc:"Research-oriented fellowship: quant research, systematic strategies, algorithm design in London." },
  { id:"comp43", name:"Jane Street SEE (Summer Engineering)", org:"Jane Street", deadline:"TBA", start:"2026-06-15", end:"2026-08-15", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Fellowship", prize:"Compensation", link:"https://www.janestreet.com/join-jane-street/programs-and-events/", desc:"Engineering discovery program: distributed systems, low-latency, functional programming." },
  { id:"comp44", name:"Jane Street WISE (Women in STEM)", org:"Jane Street", deadline:"TBA", start:"2026-06-01", end:"2026-06-05", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.janestreet.com/join-jane-street/programs-and-events/", desc:"Discovery for women in STEM: trading, technology, probability, and career development." },
  { id:"comp45", name:"Jane Street Market Data Forecasting (Kaggle)", org:"Jane Street", deadline:"Ongoing", start:"2026-01-01", end:"2026-12-31", mode:"Online", location:"Global", status:"tba", category:"ML & Data Science", prize:"Cash Prizes", link:"https://www.kaggle.com/competitions", desc:"ML competition on real Jane Street market data. Financial time-series prediction, feature selection." },
  { id:"comp46", name:"Optiver FutureFocus (AU/NZ)", org:"Optiver", deadline:"TBA", start:"2026-07-01", end:"2026-07-05", mode:"In-Person", location:"Sydney, Australia", status:"tba", category:"Discovery Program", prize:"—", link:"https://optiver.com/recruitment-events/futurefocus/", desc:"Immersive 5-day: quant research, trading strategy, SWE via live projects and simulations." },
  { id:"comp47", name:"Optiver FutureFocus (Singapore)", org:"Optiver", deadline:"TBA", start:"2026-06-01", end:"2026-06-05", mode:"In-Person", location:"Singapore", status:"tba", category:"Discovery Program", prize:"—", link:"https://optiver.com/recruitment-events", desc:"Singapore edition: systematic trading, research methodology, and engineering at Optiver." },
  { id:"comp48", name:"Princeton Quant Trading Conference", org:"Princeton", deadline:"TBA", start:"2026-02-20", end:"2026-02-20", mode:"In-Person", location:"Princeton, NJ", status:"tba", category:"Conference", prize:"—", link:"https://www.princetonquanttrading.org", desc:"Student-run conference: speakers from hedge funds and trading firms. Systematic strategies, career paths." },
  { id:"comp49", name:"QuantConnect Quant League", org:"QuantConnect", deadline:"Ongoing", start:"2026-01-01", end:"2026-12-31", mode:"Online", location:"Global", status:"tba", category:"Algo Trading", prize:"—", link:"https://www.quantconnect.com/competitions", desc:"Algo trading competitions using Lean engine. Backtesting, factor investing, systematic strategy." },
  { id:"comp50", name:"QuantVision 2026: Fordham's Quant Conf", org:"Fordham University", deadline:"TBA", start:"2026-03-15", end:"2026-03-15", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Conference", prize:"—", link:"https://www.eventbrite.com/e/quantvision-2026-fordhams-quantitative-conference-tickets-1720181371789", desc:"Student quant conference: panels on quantitative finance, algorithmic trading, ML in finance." },
  { id:"comp51", name:"Rotman International Trading Competition", org:"Rotman School", deadline:"TBA", start:"2026-02-15", end:"2026-02-17", mode:"In-Person", location:"Toronto, Canada", status:"tba", category:"Algo Trading", prize:"—", link:"https://www.rotman.utoronto.ca", desc:"40+ university competition using RIT Market Simulator. Algorithmic trading, ETF arbitrage, options." },
  { id:"comp52", name:"SIG Discovery: Quantitative Trading (Dublin)", org:"Susquehanna (SIG)", deadline:"TBA", start:"2026-06-01", end:"2026-06-03", mode:"In-Person", location:"Dublin, Ireland", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.sig.com/careers", desc:"Hands-on: options market making, probability theory, quantitative trading at Susquehanna." },
  { id:"comp53", name:"SIG Discovery: Women at Susquehanna (NYC)", org:"Susquehanna (SIG)", deadline:"TBA", start:"2026-05-01", end:"2026-05-01", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Discovery Program", prize:"—", link:"https://www.sig.com/careers", desc:"Women-focused: options market making, probability, game theory, and quantitative trading at SIG." },
  { id:"comp54", name:"Stevens HFT Competition", org:"Stevens Institute", deadline:"TBA", start:"2026-04-01", end:"2026-04-01", mode:"In-Person / Online", location:"Hoboken, NJ", status:"tba", category:"Options & Market Making", prize:"—", link:"https://www.stevens.edu", desc:"HFT competition: market microstructure, latency optimization, order book dynamics." },
  { id:"comp55", name:"Traders@MIT Competition", org:"Traders@MIT", deadline:"TBA", start:"2026-03-01", end:"2026-03-02", mode:"In-Person", location:"Cambridge, MA (MIT)", status:"tba", category:"Algo Trading", prize:"$20,000+", link:"https://traders.mit.edu", desc:"Annual intercollegiate trading competition. Two days of intensive market simulations." },
  { id:"comp56", name:"Two Sigma Financial Modeling Challenge", org:"Two Sigma", deadline:"TBA", start:"2026-05-01", end:"2026-06-30", mode:"Online", location:"Global", status:"tba", category:"ML & Data Science", prize:"Cash + Employment", link:"https://www.twosigma.com/academics/", desc:"Financial modeling and ML competition. Predictive modeling, feature engineering, systematic strategy." },
  { id:"comp57", name:"Wharton Global Quant Challenge", org:"Wharton School", deadline:"TBA", start:"2026-06-01", end:"2026-06-30", mode:"Online / Hybrid", location:"Global", status:"tba", category:"Portfolio Management", prize:"—", link:"https://wharton.upenn.edu", desc:"Quant investment strategies, portfolio construction, and risk modeling challenge from Wharton." },
  { id:"comp58", name:"WIQF Americas Conference", org:"WIQF", deadline:"TBA", start:"2026-09-01", end:"2026-09-01", mode:"In-Person", location:"New York City, NY", status:"tba", category:"Conference", prize:"—", link:"https://www.wiqf.org", desc:"Conference for women in quant finance: systematic strategies, derivatives, ML in finance." },
  { id:"comp59", name:"Quantiacs Global Quant Competition", org:"Quantiacs", deadline:"Ongoing", start:"2026-01-01", end:"2026-12-31", mode:"Online", location:"Global", status:"tba", category:"Algo Trading", prize:"Live Funding", link:"https://quantiacs.com", desc:"Algo trading with live funding potential. Trend-following, factor models, systematic strategies." },
  { id:"comp60", name:"Kalshi Trading Competition", org:"Kalshi", deadline:"TBA", start:"2026-06-01", end:"2026-06-30", mode:"Online", location:"Global", status:"tba", category:"Trading Simulation", prize:"$5,000 + Internship", link:"https://kalshi.com", desc:"Event contracts trading competition. Win $5k in Kalshi credits + potential internship opportunity." },
  // PAST / CLOSED
  { id:"comp61", name:"Jane Street IN FOCUS", org:"Jane Street", deadline:"Closed Oct 2025", start:"2026-01-15", end:"2026-01-18", mode:"In-Person", location:"New York City, NY", status:"closed", category:"Discovery Program", prize:"—", link:"https://www.janestreet.com/join-jane-street/programs-and-events/in-focus/", desc:"Past cohort. Diversity-focused: SWE, Trading, Strategy & Product tracks. Watch for next cycle." },
  { id:"comp62", name:"MIT Pokerbots 2026", org:"MIT", deadline:"Closed Jan 2026", start:"2026-01-20", end:"2026-01-31", mode:"Online + In-Person", location:"MIT, Cambridge MA", status:"closed", category:"Competitive Programming", prize:"—", link:"https://pokerbots.org", desc:"Algorithmic poker bot competition. Game theory, probabilistic reasoning, adversarial ML." },
  { id:"comp63", name:"Virtu Financial Women's Winternship", org:"Virtu Financial", deadline:"Closed", start:"2026-01-05", end:"2026-01-16", mode:"In-Person", location:"New York City, NY", status:"closed", category:"Discovery Program", prize:"—", link:"https://www.virtu.com/careers/", desc:"Women's program: trading, market structure, data analytics, visualization, regression modeling." },
]


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/interviewQuestions.js  (when splitting into separate files)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const PREREQS = {
  // Mathematics chain
  "m1":  ["m0"],                          // Multivariable Calculus → Single Variable
  "m2":  ["m0", "m1"],                    // Differential Equations → Calc I+II
  "m4":  ["m0", "m1"],                    // Linear Algebra → Calc I+II
  "m6":  ["m3", "m4"],                    // Stochastic Processes → Prob + LinAlg
  "m8":  ["m3", "m6"],                    // Theory of Probability → Prob + Stoch
  "m9":  ["m4"],                          // Matrix Methods → Linear Algebra
  "m13": ["m3", "m6"],                    // Stochastic Calculus → Prob + Stoch
  "m26": ["m3"],                          // Statistics → Probability
  // CS chain
  "c10": ["p1", "p2"],                    // Advanced Algorithms → Intro + Basic Algos
  "c16": ["c8"],                          // Distributed Systems → OS
  "c15": ["p2", "p5"],                    // Performance Engineering → Algos + C++
  // Programming chain
  "p1":  ["p2"],                          // Design & Analysis of Algos → Intro Algos
  "p5":  ["p6"],                          // C++ Advanced → Python first
  "p14": ["p5"],                          // Core C++ HFT → C++ basics
  "p15": ["p14"],                         // Low Latency → Core C++ HFT
  "p17": ["p15"],                         // Building Trading Systems → Low Latency
  // ML chain
  "ml5": ["m3", "m4"],                    // ML (Andrew Ng) → Prob + LinAlg
  "ml4": ["ml5"],                         // AI Principles → ML basics
  "ml1": ["ml5", "p18"],                  // Deep Learning → ML + PyTorch
  "ml6": ["ml5"],                         // RL → ML basics
  "ml11":["ml1"],                         // NLP → Deep Learning
  "ml12":["ml1"],                         // CNNs → Deep Learning
  // Finance chain
  "f0":  ["m3"],                          // Financial Theory → Probability
  "f1":  ["f0"],                          // Financial Markets → Financial Theory
  "f2":  [],                              // Game Theory — standalone
  "f7":  ["f1", "m3"],                    // Quant Investment Mgmt → Markets + Prob
  "f9":  ["f1"],                          // Quant Modelling → Financial Markets
  "f13": ["f1", "m3"],                    // Financial Engineering → Markets + Prob
  "f18": ["m2", "m3", "f1"],              // Math with Finance Apps → Calc+Prob+Finance
  "f22": ["f7", "ml5"],                   // Algo Trading & Portfolio Mgmt → both
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/internships.js
// INTERNSHIPS: quant internship programs with open cycles
// Fields: id, company, role, location, deadline, link, type, status, notes
// status: "open" | "tba" | "closed"
// To add: append an object following this schema
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const INTERNSHIPS = [
  // ═══ SUMMER 2026 QUANT / TRADING / RESEARCH ═══
  { id:"i1",  company:"Jane Street",           role:"Quantitative Trader Intern",          location:"NYC / London / Hong Kong",       deadline:"2026-10-15", link:"https://www.janestreet.com/join-jane-street/internship/",      type:"Trading",    status:"tba",  notes:"Apply Aug–Oct for summer 2027. Hiring typically opens in autumn." },
  { id:"i2",  company:"Citadel",               role:"Quantitative Research Intern",        location:"Chicago / NYC / London",          deadline:"2026-09-01", link:"https://www.citadel.com/careers/open-opportunities/students/", type:"Quant",      status:"tba",  notes:"Separate tracks: QR, Trading, SWE. Opens Sept for summer 2027." },
  { id:"i3",  company:"Citadel Securities",    role:"Quant Research / Trading Intern",     location:"Chicago / NYC / Dublin",          deadline:"2026-09-01", link:"https://www.citadelsecurities.com/careers/open-opportunities/students/", type:"Trading", status:"tba", notes:"Application window typically Sept–Oct." },
  { id:"i4",  company:"Two Sigma",             role:"Quantitative Research Intern",        location:"NYC",                             deadline:"2026-10-01", link:"https://www.twosigma.com/careers/",                           type:"Quant",      status:"tba",  notes:"QR intern program — PhD/Masters preferred. Opens Oct." },
  { id:"i5",  company:"D.E. Shaw",             role:"Quantitative Analyst / Trader Intern",location:"NYC",                             deadline:"2026-09-15", link:"https://www.deshaw.com/careers/open-positions",              type:"Quant",      status:"tba",  notes:"Multiple tracks. Discovery programmes run year-round." },
  { id:"i6",  company:"IMC Trading",           role:"Trader / Quant Developer Intern",     location:"Amsterdam / Chicago / Sydney",    deadline:"2026-10-01", link:"https://imc.com/eu/career-opportunities/",                   type:"Trading",    status:"tba",  notes:"IMC Prosperity winners are fast-tracked." },
  { id:"i7",  company:"Optiver",               role:"Trader / Quant Researcher Intern",    location:"Amsterdam / Sydney / Singapore",  deadline:"2026-10-01", link:"https://optiver.com/working-at-optiver/career-opportunities/",type:"Trading",    status:"tba",  notes:"FutureFocus events are a direct pipeline to internships." },
  { id:"i8",  company:"Hudson River Trading",  role:"Algorithm Developer Intern",          location:"NYC / London / Singapore",        deadline:"2026-10-15", link:"https://www.hudsonrivertrading.com/careers/",                 type:"SWE/Quant",  status:"tba",  notes:"Focus on low-latency C++ and algo development." },
  { id:"i9",  company:"Susquehanna (SIG)",     role:"Quantitative Trader Intern",          location:"Bala Cynwyd PA / Dublin",         deadline:"2026-10-01", link:"https://careers.sig.com/",                                   type:"Trading",    status:"tba",  notes:"Discovery Days are prerequisite recommended." },
  { id:"i10", company:"Jump Trading",          role:"Quantitative Research Intern",        location:"Chicago / NYC / London",          deadline:"2026-11-01", link:"https://www.jumptrading.com/careers/",                        type:"Quant",      status:"tba",  notes:"Strong emphasis on maths olympiad background." },
  { id:"i11", company:"Akuna Capital",         role:"Quantitative Trading Intern",         location:"Chicago / Sydney / Singapore",    deadline:"2026-09-01", link:"https://akunacapital.com/careers",                            type:"Trading",    status:"tba",  notes:"Options-focused. Sneak Peek Week is direct pipeline." },
  { id:"i12", company:"DRW / Cumberland",      role:"Quantitative Trading Intern",         location:"Chicago / London",                deadline:"2026-10-01", link:"https://drw.com/careers/",                                   type:"Trading",    status:"tba",  notes:"Also hires for crypto (Cumberland) and systematic research." },
  { id:"i13", company:"Virtu Financial",       role:"Quantitative Research Intern",        location:"NYC",                             deadline:"2026-10-01", link:"https://www.virtu.com/careers/",                             type:"Quant",      status:"tba",  notes:"Women's Winternship runs January each year." },
  { id:"i14", company:"Five Rings Capital",    role:"Quantitative Trading Intern",         location:"NYC",                             deadline:"2026-09-01", link:"https://fiverings.com/jobs/",                                 type:"Trading",    status:"tba",  notes:"Very small team — highly selective, strong maths required." },
  { id:"i15", company:"Bridgewater",           role:"Investment Logic Intern",             location:"Westport CT",                     deadline:"2026-11-01", link:"https://www.bridgewater.com/careers",                        type:"Macro/Quant",status:"tba",  notes:"Rising Fellows / immersion programmes run alongside internships." },
  { id:"i16", company:"AQR Capital",           role:"Quantitative Research Intern",        location:"Greenwich CT / London",           deadline:"2026-10-15", link:"https://www.aqr.com/About-Us/Careers",                       type:"Quant",      status:"tba",  notes:"Strong factor-model and academic research culture." },
  { id:"i17", company:"Point72",               role:"Quantitative Analyst Intern",         location:"Stamford CT / NYC / London",      deadline:"2026-10-01", link:"https://point72.com/careers/",                               type:"Quant",      status:"tba",  notes:"Cubist Systematic Strategies intern track available." },
  { id:"i18", company:"WorldQuant",            role:"Quantitative Researcher Intern",      location:"NYC / Singapore / Warsaw",        deadline:"2026-11-01", link:"https://www.worldquant.com/career-listing/",                  type:"Quant",      status:"tba",  notes:"BRAIN IQC competition is a direct pipeline." },
  { id:"i19", company:"Goldman Sachs",         role:"Quantitative Strategies Intern",      location:"NYC / London / Hong Kong",        deadline:"2026-10-01", link:"https://www.goldmansachs.com/careers/",                      type:"Bank Quant", status:"tba",  notes:"Strats division. Apply through main campus recruiting portal." },
  { id:"i20", company:"Morgan Stanley",        role:"Quantitative Finance Intern",         location:"NYC / London",                    deadline:"2026-10-01", link:"https://www.morganstanley.com/people-opportunities/students-graduates", type:"Bank Quant", status:"tba", notes:"MSET and QF intern streams. Strong coding required." },
  { id:"i21", company:"J.P. Morgan",           role:"Quantitative Analytics Intern",       location:"NYC / London / Singapore",        deadline:"2026-10-01", link:"https://careers.jpmorgan.com/global/en/students",             type:"Bank Quant", status:"tba",  notes:"Separate QA and Securities intern tracks." },
  { id:"i22", company:"Qube Research & Tech",  role:"Quantitative Researcher Intern",      location:"London / Hong Kong / Paris",      deadline:"2026-11-01", link:"https://www.qube-rt.com/careers/",                           type:"Quant",      status:"tba",  notes:"Very fast-growing firm. Strong stats + ML background required." },
  { id:"i23", company:"Squarepoint Capital",   role:"Quantitative Researcher Intern",      location:"London / NYC / Singapore",        deadline:"2026-11-01", link:"https://www.squarepoint-capital.com/careers",                 type:"Quant",      status:"tba",  notes:"Academic research-heavy culture. PhD pipeline." },
  { id:"i24", company:"Man AHL",               role:"Quant Researcher Intern",             location:"London / Oxford",                 deadline:"2026-11-01", link:"https://www.man.com/ahl/careers",                            type:"Quant",      status:"tba",  notes:"Part of Man Group. Time-series and ML focus." },
  { id:"i25", company:"Schonfeld",             role:"Quantitative Research Intern",        location:"NYC / London",                    deadline:"2026-10-15", link:"https://www.schonfeld.com/careers/",                         type:"Quant",      status:"tba",  notes:"Discretionary and systematic tracks available." },
  // ═══ SWE / QUANT TECH INTERNSHIPS ═══
  { id:"i26", company:"Jane Street",           role:"Software Engineer Intern (JSIP)",     location:"NYC",                             deadline:"2026-02-08", link:"https://www.janestreet.com/join-jane-street/programs-and-events/jsip/", type:"SWE", status:"open", notes:"JSIP is a summer SWE immersion. Deadline Feb 8 2026." },
  { id:"i27", company:"Citadel",               role:"Software Engineer Intern",            location:"Chicago / NYC",                   deadline:"2026-09-01", link:"https://www.citadel.com/careers/open-opportunities/students/", type:"SWE", status:"tba",  notes:"Separate SWE intern track from QR/trading." },
  { id:"i28", company:"Two Sigma",             role:"Software Engineering Intern",         location:"NYC",                             deadline:"2026-10-01", link:"https://www.twosigma.com/careers/",                           type:"SWE",        status:"tba",  notes:"SWE intern focuses on trading infrastructure and data systems." },
  { id:"i29", company:"Bloomberg",             role:"Financial Software Developer Intern", location:"NYC / London",                    deadline:"2026-10-15", link:"https://careers.bloomberg.com/",                             type:"SWE/FinTech",status:"tba",  notes:"Works on core Terminal, data, and analytics infrastructure." },
  { id:"i30", company:"IMC Trading",           role:"Software Engineer Intern",            location:"Amsterdam / Chicago",             deadline:"2026-10-01", link:"https://imc.com/eu/career-opportunities/",                   type:"SWE",        status:"tba",  notes:"Low-latency C++ systems focus." },
]

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/flashcards.js
// FLASHCARD_DECKS: spaced-repetition flashcards for quant concepts
// Each deck: { id, name, color, cards: [{q, a}] }
// To add a card: append { q, a } to the relevant deck's cards array
// To add a deck: append a new deck object
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/jobs.js
// JOBS: Full-time quant roles — QR, QT, QD, SWE at quant firms
// Fields: id, company, role, type, location, link, status, notes, posted
// status: "open" | "rolling" | "closed"
// type: "QR" | "QT" | "QD" | "SWE" | "Risk" | "Other"
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const JOBS = [
  { id:"j1",  company:"Jane Street",       role:"Quantitative Researcher",        type:"QR",  location:"New York / London",   status:"rolling", link:"https://www.janestreet.com/join-jane-street/open-roles/", notes:"Core research role — probability, maths puzzles", posted:"Rolling" },
  { id:"j2",  company:"Jane Street",       role:"Quantitative Trader",            type:"QT",  location:"New York / London / HK",status:"rolling",link:"https://www.janestreet.com/join-jane-street/open-roles/", notes:"Trading & research combined", posted:"Rolling" },
  { id:"j3",  company:"Citadel",           role:"Quantitative Researcher",        type:"QR",  location:"Chicago / New York",  status:"open",    link:"https://www.citadel.com/careers/", notes:"Markets, Equities, Fixed Income desks", posted:"2026-01" },
  { id:"j4",  company:"Citadel Securities","role":"Quantitative Developer",       type:"QD",  location:"Chicago / London",    status:"open",    link:"https://www.citadelsecurities.com/careers/", notes:"C++ heavy, low-latency focus", posted:"2026-01" },
  { id:"j5",  company:"Two Sigma",         role:"Quantitative Research Associate",type:"QR",  location:"New York",            status:"open",    link:"https://www.twosigma.com/careers/", notes:"Statistical modelling & ML", posted:"2026-02" },
  { id:"j6",  company:"Two Sigma",         role:"Quantitative Software Engineer", type:"SWE", location:"New York / Houston",  status:"open",    link:"https://www.twosigma.com/careers/", notes:"Python/C++, distributed systems", posted:"2026-02" },
  { id:"j7",  company:"D.E. Shaw",         role:"Quantitative Analyst",           type:"QR",  location:"New York",            status:"rolling", link:"https://www.deshaw.com/careers/", notes:"Discretionary + systematic", posted:"Rolling" },
  { id:"j8",  company:"Renaissance Technologies","role":"Research Analyst",       type:"QR",  location:"New York",            status:"rolling", link:"https://careers.rentec.com/", notes:"PhD preferred, very selective", posted:"Rolling" },
  { id:"j9",  company:"Virtu Financial",   role:"Quantitative Researcher",        type:"QR",  location:"New York",            status:"open",    link:"https://www.virtu.com/careers/", notes:"Market making, execution research", posted:"2026-01" },
  { id:"j10", company:"Optiver",           role:"Quantitative Researcher",        type:"QR",  location:"Amsterdam / Chicago", status:"open",    link:"https://optiver.com/working-at-optiver/career-opportunities/", notes:"Options & vol focus", posted:"2026-02" },
  { id:"j11", company:"Optiver",           role:"Software Engineer (Trading)",    type:"SWE", location:"Amsterdam / Chicago / Sydney",status:"open",link:"https://optiver.com/working-at-optiver/career-opportunities/", notes:"Low-latency C++", posted:"2026-02" },
  { id:"j12", company:"IMC Trading",       role:"Quantitative Researcher",        type:"QR",  location:"Amsterdam / Chicago", status:"open",    link:"https://careers.imc.com/", notes:"Options market making", posted:"2026-01" },
  { id:"j13", company:"Jump Trading",      role:"Quantitative Researcher",        type:"QR",  location:"Chicago / London",    status:"rolling", link:"https://www.jumptrading.com/careers/", notes:"Very competitive, PhD focus", posted:"Rolling" },
  { id:"j14", company:"SIG",               role:"Quantitative Trader",            type:"QT",  location:"Philadelphia",        status:"rolling", link:"https://sig.com/open-positions/", notes:"Options trading, training programme", posted:"Rolling" },
  { id:"j15", company:"Hudson River Trading","role":"Algorithm Developer",        type:"QD",  location:"New York",            status:"open",    link:"https://www.hudsonrivertrading.com/careers/", notes:"C++/Python, cross-discipline", posted:"2026-01" },
  { id:"j16", company:"Millennium Management","role":"Quantitative Researcher",   type:"QR",  location:"New York / London",   status:"rolling", link:"https://www.mlp.com/careers/", notes:"Multi-strat pod structure", posted:"Rolling" },
  { id:"j17", company:"AQR Capital",       role:"Quantitative Research Associate",type:"QR",  location:"Greenwich / London",  status:"open",    link:"https://careers.aqr.com/", notes:"Factor investing & alternatives", posted:"2026-02" },
  { id:"j18", company:"Man Group",         role:"Quantitative Researcher",        type:"QR",  location:"London",              status:"open",    link:"https://www.man.com/careers", notes:"Man AHL/Numeric systematic", posted:"2026-01" },
  { id:"j19", company:"Squarepoint Capital","role":"Quantitative Developer",      type:"QD",  location:"London / New York",   status:"rolling", link:"https://www.squarepoint-capital.com/careers", notes:"ML & systems dev", posted:"Rolling" },
  { id:"j20", company:"Cubist Systematic", role:"Quantitative Researcher",        type:"QR",  location:"New York",            status:"open",    link:"https://point72.com/cubist/", notes:"Point72's systematic arm", posted:"2026-01" },
]


const SCHEDULES = {
  m4: {
    code:"18.06", fullName:"Linear Algebra", textbook:"Introduction to Linear Algebra — Gilbert Strang (5th ed.)",
    playlistUrl:"https://www.youtube.com/playlist?list=PLE7DDD91010BC51F8",
    ocwUrl:OCW+"18-06-linear-algebra-spring-2010/",
    notesPage:OCW+"18-06-linear-algebra-spring-2010/pages/lecture-notes/",
    psPage:OCW+"18-06-linear-algebra-spring-2010/pages/assignments/",
    lectures:[
      {n:1,  title:"The Geometry of Linear Equations",                   ps:null},
      {n:2,  title:"Elimination with Matrices",                          ps:null},
      {n:3,  title:"Matrix Operations and Inverses",                     ps:"ps1"},
      {n:4,  title:"Factorization into A = LU",                          ps:null},
      {n:5,  title:"Transposes, Permutations, Spaces Rⁿ",                ps:"ps2"},
      {n:6,  title:"Column Space and Nullspace",                         ps:null},
      {n:7,  title:"Solving Ax = 0: Pivot Variables",                    ps:null},
      {n:8,  title:"Solving Ax = b: Row Reduced Form R",                 ps:"ps3"},
      {n:9,  title:"Independence, Basis, and Dimension",                 ps:null},
      {n:10, title:"The Four Fundamental Subspaces",                     ps:"ps4"},
      {n:11, title:"Matrix Spaces; Rank 1; Small World Graphs",          ps:null},
      {n:12, title:"Graphs, Networks, Incidence Matrices",               ps:"ps5"},
      {n:13, title:"🎯 Exam 1 Review",                                   ps:null},
      {n:14, title:"Orthogonal Vectors and Subspaces",                   ps:null},
      {n:15, title:"Projections onto Subspaces",                         ps:null},
      {n:16, title:"Projection Matrices and Least Squares",              ps:null},
      {n:17, title:"Orthogonal Matrices and Gram-Schmidt",               ps:"ps6"},
      {n:18, title:"Properties of Determinants",                         ps:null},
      {n:19, title:"Determinant Formulas and Cofactors",                 ps:null},
      {n:20, title:"Cramer's Rule, Inverse Matrix, and Volume",          ps:"ps7"},
      {n:21, title:"Eigenvalues and Eigenvectors",                       ps:null},
      {n:22, title:"Diagonalization and Powers of A",                    ps:null},
      {n:23, title:"Differential Equations and exp(At)",                 ps:null},
      {n:24, title:"Markov Matrices; Fourier Series",                    ps:"ps8"},
      {n:25, title:"🎯 Exam 2 Review",                                   ps:null},
      {n:26, title:"Symmetric Matrices and Positive Definiteness",       ps:null},
      {n:27, title:"Complex Matrices; Fast Fourier Transform",           ps:null},
      {n:28, title:"Positive Definite Matrices and Minima",              ps:"ps9"},
      {n:29, title:"Similar Matrices and Jordan Form",                   ps:null},
      {n:30, title:"Singular Value Decomposition (SVD)",                 ps:null},
      {n:31, title:"Linear Transformations and Their Matrices",          ps:null},
      {n:32, title:"Change of Basis; Image Compression",                ps:"ps10"},
      {n:33, title:"🎯 Exam 3 Review",                                   ps:null},
      {n:34, title:"Left and Right Inverses; Pseudoinverse",             ps:null},
      {n:35, title:"🏁 Final Review",                                    ps:null},
    ],
    problemSets:[
      {id:"ps1",  title:"PS 1",  assignedAfter:3,  covers:"L1–3: Systems of equations, elimination, matrix operations"},
      {id:"ps2",  title:"PS 2",  assignedAfter:5,  covers:"L4–5: LU factorization, permutations, vector spaces Rⁿ"},
      {id:"ps3",  title:"PS 3",  assignedAfter:8,  covers:"L6–8: Null/column spaces, RREF, complete solutions to Ax=b"},
      {id:"ps4",  title:"PS 4",  assignedAfter:10, covers:"L9–10: Independence, basis, dimension, four fundamental subspaces"},
      {id:"ps5",  title:"PS 5",  assignedAfter:12, covers:"L11–12: Rank-1 matrices, graph incidence matrices"},
      {id:"ps6",  title:"PS 6",  assignedAfter:17, covers:"L14–17: Orthogonality, projections, least squares, Gram-Schmidt"},
      {id:"ps7",  title:"PS 7",  assignedAfter:20, covers:"L18–20: Determinants, cofactors, Cramer's rule"},
      {id:"ps8",  title:"PS 8",  assignedAfter:24, covers:"L21–24: Eigenvalues, diagonalization, exp(At), Markov chains"},
      {id:"ps9",  title:"PS 9",  assignedAfter:28, covers:"L26–28: Symmetric matrices, positive definiteness"},
      {id:"ps10", title:"PS 10", assignedAfter:32, covers:"L29–32: Jordan form, SVD, linear transformations"},
    ],
  },
  m26: {
    code:"18.650", fullName:"Statistics for Applications", textbook:"All of Statistics — Larry Wasserman (free PDF via CMU)",
    playlistUrl:"https://www.youtube.com/playlist?list=PLUl4u3cNGP60uVBMaoNERc6knT_MgPKS0",
    ocwUrl:OCW+"18-650-statistics-for-applications-fall-2016/",
    notesPage:OCW+"18-650-statistics-for-applications-fall-2016/pages/lecture-slides/",
    psPage:OCW+"18-650-statistics-for-applications-fall-2016/pages/assignments/",
    lectures:[
      {n:1,  title:"Introduction to Statistics",                              ps:null},
      {n:2,  title:"Parametric Statistical Models",                           ps:"ps1"},
      {n:3,  title:"Maximum Likelihood Estimation (MLE)",                     ps:null},
      {n:4,  title:"Properties of MLE: Consistency & Asymptotic Normality",   ps:"ps2"},
      {n:5,  title:"Hypothesis Testing: Wald & Likelihood Ratio Tests",       ps:null},
      {n:6,  title:"Goodness of Fit: Chi-Square Test",                        ps:"ps3"},
      {n:7,  title:"Regression: Linear Models",                               ps:null},
      {n:8,  title:"Bayesian Statistics: Priors and Posteriors",              ps:"ps4"},
      {n:9,  title:"Bayesian: MAP, Credible Intervals",                       ps:null},
      {n:10, title:"Multivariate Statistics: Principal Component Analysis",   ps:"ps5"},
      {n:11, title:"Generalized Linear Models (GLMs)",                        ps:null},
      {n:12, title:"GLMs: Logistic and Poisson Regression",                   ps:"ps6"},
      {n:13, title:"Mixture Models",                                          ps:null},
      {n:14, title:"Expectation-Maximization (EM) Algorithm",                 ps:"ps7"},
      {n:15, title:"Computation Graphs and Backpropagation",                  ps:null},
      {n:16, title:"Neural Networks: Feedforward",                            ps:"ps8"},
      {n:17, title:"Monte Carlo Simulation",                                  ps:null},
      {n:18, title:"Markov Chains",                                           ps:"ps9"},
      {n:19, title:"Markov Decision Processes",                               ps:null},
      {n:20, title:"🏁 Final Review",                                         ps:null},
    ],
    problemSets:[
      {id:"ps1", title:"PS 1", assignedAfter:2,  covers:"L1–2: Identifiable models, sufficient statistics"},
      {id:"ps2", title:"PS 2", assignedAfter:4,  covers:"L3–4: MLE computation, Fisher information, asymptotic CIs"},
      {id:"ps3", title:"PS 3", assignedAfter:6,  covers:"L5–6: Hypothesis testing, p-values, chi-square goodness of fit"},
      {id:"ps4", title:"PS 4", assignedAfter:8,  covers:"L7–8: OLS regression, Bayesian inference, conjugate priors"},
      {id:"ps5", title:"PS 5", assignedAfter:10, covers:"L9–10: MAP estimators, credible intervals, PCA derivation"},
      {id:"ps6", title:"PS 6", assignedAfter:12, covers:"L11–12: GLM link functions, logistic regression MLE"},
      {id:"ps7", title:"PS 7", assignedAfter:14, covers:"L13–14: Gaussian mixture models, EM derivation"},
      {id:"ps8", title:"PS 8", assignedAfter:16, covers:"L15–16: Backpropagation calculus, feedforward nets"},
      {id:"ps9", title:"PS 9", assignedAfter:18, covers:"L17–18: Monte Carlo estimation, Markov chains, MCMC"},
    ],
  },
  c1: {
    code:"6.041SC", fullName:"Probabilistic Systems Analysis", textbook:"Introduction to Probability — Bertsekas & Tsitsiklis (2nd ed.)",
    playlistUrl:"https://www.youtube.com/playlist?list=PLUl4u3cNGP60A3XMwZ5sep719_nh95qOe",
    ocwUrl:OCW+"6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/",
    notesPage:OCW+"6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/",
    psPage:OCW+"6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/assignments/",
    lectures:[
      {n:1,  title:"Probability Models and Axioms",                            ps:null},
      {n:2,  title:"Conditioning and Bayes' Rule",                             ps:"ps1"},
      {n:3,  title:"Independence",                                             ps:null},
      {n:4,  title:"Counting",                                                 ps:"ps2"},
      {n:5,  title:"Discrete Random Variables I: PMF, Expectation",           ps:null},
      {n:6,  title:"Discrete Random Variables II: Variance, CDF",             ps:"ps3"},
      {n:7,  title:"Discrete Random Variables III: Conditional Distributions", ps:null},
      {n:8,  title:"Continuous Random Variables",                              ps:"ps4"},
      {n:9,  title:"Multiple Continuous Random Variables",                     ps:null},
      {n:10, title:"Continuous Bayes' Rule; Derived Distributions",            ps:"ps5"},
      {n:11, title:"Covariance; Convolution",                                  ps:null},
      {n:12, title:"Iterated Expectations; Sum of Random Number of RVs",      ps:"ps6"},
      {n:13, title:"Bernoulli Process",                                        ps:null},
      {n:14, title:"Poisson Process I",                                        ps:"ps7"},
      {n:15, title:"Poisson Process II",                                       ps:null},
      {n:16, title:"Markov Chains I: Discrete Time",                          ps:"ps8"},
      {n:17, title:"Markov Chains II: Steady State",                          ps:null},
      {n:18, title:"Markov Chains III: Absorption, Convergence",              ps:null},
      {n:19, title:"Weak Law of Large Numbers",                                ps:"ps9"},
      {n:20, title:"Central Limit Theorem",                                    ps:null},
      {n:21, title:"Bayesian Statistical Inference I",                         ps:null},
      {n:22, title:"Bayesian Statistical Inference II",                        ps:"ps10"},
      {n:23, title:"Classical Statistical Inference I: MLE",                  ps:null},
      {n:24, title:"Classical Inference II: Hypothesis Testing",              ps:null},
      {n:25, title:"🏁 Final Review",                                          ps:null},
    ],
    problemSets:[
      {id:"ps1",  title:"PS 1",  assignedAfter:2,  covers:"L1–2: Sample spaces, probability laws, conditional probability"},
      {id:"ps2",  title:"PS 2",  assignedAfter:4,  covers:"L3–4: Independence of events, counting, combinations"},
      {id:"ps3",  title:"PS 3",  assignedAfter:6,  covers:"L5–6: Geometric/binomial/Poisson PMFs, expectation, variance"},
      {id:"ps4",  title:"PS 4",  assignedAfter:8,  covers:"L7–8: Conditional PMFs, continuous RVs, normal/exponential PDFs"},
      {id:"ps5",  title:"PS 5",  assignedAfter:10, covers:"L9–10: Joint distributions, continuous Bayes, derived distributions"},
      {id:"ps6",  title:"PS 6",  assignedAfter:12, covers:"L11–12: Covariance, correlation, iterated expectation"},
      {id:"ps7",  title:"PS 7",  assignedAfter:14, covers:"L13–14: Bernoulli/Poisson processes, memorylessness"},
      {id:"ps8",  title:"PS 8",  assignedAfter:16, covers:"L15–16: Poisson II, Markov chains, transition matrices"},
      {id:"ps9",  title:"PS 9",  assignedAfter:19, covers:"L17–19: Steady state, absorption, WLLN"},
      {id:"ps10", title:"PS 10", assignedAfter:22, covers:"L20–22: CLT, confidence intervals, Bayesian inference"},
    ],
  },
  c3: {
    code:"6.006", fullName:"Introduction to Algorithms", textbook:"Introduction to Algorithms (CLRS) — Cormen, Leiserson, Rivest, Stein",
    playlistUrl:"https://www.youtube.com/playlist?list=PLUl4u3cNGP61Oq3tWYp6V_F-5jb5L2iHb",
    ocwUrl:OCW+"6-006-introduction-to-algorithms-fall-2011/",
    notesPage:OCW+"6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
    psPage:OCW+"6-006-introduction-to-algorithms-fall-2011/pages/assignments/",
    lectures:[
      {n:1,  title:"Algorithmic Thinking, Peak Finding",                       ps:null},
      {n:2,  title:"Models of Computation, Document Distance",                 ps:"ps1"},
      {n:3,  title:"Insertion Sort, Merge Sort",                               ps:null},
      {n:4,  title:"Heaps and Heap Sort",                                      ps:"ps2"},
      {n:5,  title:"Binary Search Trees, BST Sort",                           ps:null},
      {n:6,  title:"AVL Trees, AVL Sort",                                      ps:null},
      {n:7,  title:"Counting Sort, Radix Sort, Lower Bounds for Sorting",      ps:"ps3"},
      {n:8,  title:"Hashing with Chaining",                                   ps:null},
      {n:9,  title:"Table Doubling, Karp-Rabin",                               ps:"ps4"},
      {n:10, title:"Open Addressing, Cryptographic Hashing",                  ps:null},
      {n:11, title:"Integer Arithmetic, Karatsuba Multiplication",            ps:"ps5"},
      {n:12, title:"Square Roots, Newton's Method",                           ps:null},
      {n:13, title:"Breadth-First Search (BFS)",                              ps:null},
      {n:14, title:"Depth-First Search, Topological Sorting",                 ps:"ps6"},
      {n:15, title:"Single-Source Shortest Paths Problem",                    ps:null},
      {n:16, title:"Dijkstra's Algorithm",                                    ps:null},
      {n:17, title:"Bellman-Ford Algorithm",                                  ps:"ps7"},
      {n:18, title:"Speeding up Dijkstra",                                    ps:null},
      {n:19, title:"Dynamic Programming I: Fibonacci, Shortest Paths",        ps:null},
      {n:20, title:"Dynamic Programming II: Text Justification, Blackjack",   ps:"ps8"},
      {n:21, title:"Dynamic Programming III: Edit Distance, Knapsack",        ps:null},
      {n:22, title:"Dynamic Programming IV: Guitar Fingering, Tetris",        ps:null},
    ],
    problemSets:[
      {id:"ps1", title:"PS 1", assignedAfter:2,  covers:"L1–2: Peak finding, O-notation, document distance"},
      {id:"ps2", title:"PS 2", assignedAfter:4,  covers:"L3–4: Sorting algorithms, heap operations"},
      {id:"ps3", title:"PS 3", assignedAfter:7,  covers:"L5–7: BST, AVL rotations, counting/radix sort"},
      {id:"ps4", title:"PS 4", assignedAfter:9,  covers:"L8–9: Hash functions, chaining, rolling hash"},
      {id:"ps5", title:"PS 5", assignedAfter:11, covers:"L10–11: Open addressing, Karatsuba multiplication"},
      {id:"ps6", title:"PS 6", assignedAfter:14, covers:"L13–14: BFS shortest paths, DFS, topological sort"},
      {id:"ps7", title:"PS 7", assignedAfter:17, covers:"L15–17: Dijkstra, Bellman-Ford, negative cycles"},
      {id:"ps8", title:"PS 8", assignedAfter:20, covers:"L19–20: DP memoization vs tabulation, text justification"},
    ],
  },
  c0: {
    code:"6.042J", fullName:"Mathematics for Computer Science", textbook:"Mathematics for Computer Science — Lehman, Leighton, Meyer (free PDF on OCW)",
    playlistUrl:"https://www.youtube.com/playlist?list=PLB7540DEDD482705B",
    ocwUrl:OCW+"6-042j-mathematics-for-computer-science-fall-2010/",
    notesPage:OCW+"6-042j-mathematics-for-computer-science-fall-2010/pages/readings/",
    psPage:OCW+"6-042j-mathematics-for-computer-science-fall-2010/pages/assignments/",
    lectures:[
      {n:1,  title:"Introduction and Proofs",                     ps:null},
      {n:2,  title:"Induction I",                                 ps:null},
      {n:3,  title:"Induction II",                                ps:"ps1"},
      {n:4,  title:"Number Theory I: Divisibility",               ps:null},
      {n:5,  title:"Number Theory II: GCD, Modular Arithmetic",   ps:"ps2"},
      {n:6,  title:"Graph Theory and Coloring",                   ps:null},
      {n:7,  title:"Matching Problems",                           ps:"ps3"},
      {n:8,  title:"Graph Theory II: Minimum Spanning Trees",     ps:null},
      {n:9,  title:"Communication Networks",                      ps:"ps4"},
      {n:10, title:"Graph Theory III: Directed Graphs, DAGs",     ps:null},
      {n:11, title:"Relations and Partial Orders",                ps:"ps5"},
      {n:12, title:"Sums",                                        ps:null},
      {n:13, title:"Sums and Asymptotics",                        ps:"ps6"},
      {n:14, title:"Divide-and-Conquer Recurrences",              ps:null},
      {n:15, title:"Linear Recurrences",                          ps:"ps7"},
      {n:16, title:"Counting Rules I",                            ps:null},
      {n:17, title:"Counting Rules II",                           ps:"ps8"},
      {n:18, title:"Probability Introduction",                    ps:null},
      {n:19, title:"Conditional Probability",                     ps:null},
      {n:20, title:"Independence",                                ps:"ps9"},
      {n:21, title:"Random Variables",                            ps:null},
      {n:22, title:"Expectation I",                               ps:null},
      {n:23, title:"Expectation II",                              ps:"ps10"},
      {n:24, title:"Large Deviations: Markov & Chebyshev Bounds", ps:null},
      {n:25, title:"Random Walks",                                ps:null},
    ],
    problemSets:[
      {id:"ps1",  title:"PS 1",  assignedAfter:3,  covers:"L1–3: Logic, proof methods, strong induction"},
      {id:"ps2",  title:"PS 2",  assignedAfter:5,  covers:"L4–5: Number theory, GCD, modular arithmetic, RSA"},
      {id:"ps3",  title:"PS 3",  assignedAfter:7,  covers:"L6–7: Graph coloring, bipartite matching, stable marriage"},
      {id:"ps4",  title:"PS 4",  assignedAfter:9,  covers:"L8–9: MST algorithms, networks, routing, latency"},
      {id:"ps5",  title:"PS 5",  assignedAfter:11, covers:"L10–11: DAGs, topological sort, partial orders"},
      {id:"ps6",  title:"PS 6",  assignedAfter:13, covers:"L12–13: Summation formulas, asymptotics"},
      {id:"ps7",  title:"PS 7",  assignedAfter:15, covers:"L14–15: Recurrences, master theorem"},
      {id:"ps8",  title:"PS 8",  assignedAfter:17, covers:"L16–17: Permutations, combinations, inclusion-exclusion"},
      {id:"ps9",  title:"PS 9",  assignedAfter:20, covers:"L18–20: Sample spaces, conditional probability, independence"},
      {id:"ps10", title:"PS 10", assignedAfter:23, covers:"L21–23: Random variables, expectation, variance"},
    ],
  },
}

// ─────────────────────────────────────────────
//  COMPONENT: COURSE TUTOR — floating AI bubble inside CourseDetail
// ─────────────────────────────────────────────

const TREE_EDGES = {
  "Mathematics": [
    ["m0","m1"],["m1","m2"],["m0","m3"],["m0","m4"],
    ["m4","m9"],["m3","m6"],["m6","m13"],["m3","m8"],
    ["m3","m12"],["m3","m17"],["m17","m18"],["m3","m26"],
    ["m3","m7"],["m1","m21"],["m21","m23"],["m4","m20"],
    ["m24","m29"],["m24","m20"],
  ],
  "Comp Sci": [
    ["c0","c1"],["c0","c7"],["c3","c4"],["c8","c16"],
    ["c2","c6"],["c2","c20"],["c7","c10"],["c7","c11"],
    ["c8","c15"],["c8","c9"],["c17","c23"],["c18","c23"],
  ],
  "Programming": [
    ["p6","p0"],["p0","p2"],["p2","p1"],["p1","p10"],
    ["p6","p5"],["p5","p14"],["p14","p15"],["p15","p17"],
    ["p4","p5"],["p6","p18"],["p18","p19"],["p6","p20"],
    ["p5","p13"],["p6","p8"],["p8","p9"],["p6","p23"],["p23","p24"],
  ],
  "Machine Learning": [
    ["ml5","ml3"],["ml5","ml4"],["ml5","ml0"],["ml5","ml6"],
    ["ml5","ml7"],["ml3","ml1"],["ml1","ml11"],["ml1","ml12"],
    ["ml1","ml2"],["ml0","ml9"],["ml6","ml7"],
  ],
  "Finance & Economics": [
    ["f3","f4"],["f0","f1"],["f1","f7"],["f1","f9"],
    ["f1","f13"],["f1","f16"],["f16","f17"],["f1","f18"],
    ["f7","f22"],["f8","f21"],["f0","f8"],["f14","f24"],["f14","f25"],
    ["f11","f12"],
  ],
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// COMPONENT: SkillTreeView — tabbed, one subject at a time
// Arc progress ring · name labels below nodes · side panel · P-A larger nodes
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const ROADMAP_TRACKS = {
  qr: {
    id: "qr",
    title: "Quantitative Researcher",
    icon: "◉",
    color: "#C17F3A",
    desc: "Build alpha signals, statistical models and research systematic strategies at a hedge fund or prop shop.",
    timeline: "18–24 months",
    // Priority-A course IDs most relevant to this track
    courses: ["m0","m1","m2","m3","m4","m5","ml0","ml1","ml2","ml3","ml4","f0","f1","f7","f16","f18","f22","p0","c0","c7","c10","c20"],
    interview_cats: ["Probability & Stats","ML for Finance","Options & Derivatives","Brainteasers"],
    comp_keywords: ["research","alpha","quant","kaggle","data","ML"],
    firms: ["Jane Street","Two Sigma","D.E. Shaw","Renaissance Technologies","AQR Capital","Man Group","Citadel","Millennium Management","Cubist Systematic"],
    milestones: [
      { id:"ms_qr1", label:"Complete core probability & statistics sequence",   courses:["m0","m1","m2","m3","c1","c7"] },
      { id:"ms_qr2", label:"Complete ML foundations (supervised + unsupervised)",courses:["ml0","ml1","ml2","ml3","ml4"] },
      { id:"ms_qr3", label:"Complete quantitative finance sequence",             courses:["f0","f1","f7","f16","f18","f22"] },
      { id:"ms_qr4", label:"Enter a quant research competition",                courses:[] },
      { id:"ms_qr5", label:"Score 8+/10 on 3 consecutive interview sessions",   courses:[] },
      { id:"ms_qr6", label:"Network with 5 QR professionals",                   courses:[] },
    ],
  },
  qt: {
    id: "qt",
    title: "Quantitative Trader",
    icon: "⬡",
    color: "#10b981",
    desc: "Execute trades, manage risk and build intuition for pricing and market microstructure at a trading firm.",
    timeline: "12–18 months",
    courses: ["m0","m1","m2","m3","m4","f0","f1","f2","f3","f4","f7","f13","f16","f18","c10","c13","c20","p0"],
    interview_cats: ["Options & Derivatives","Market Making & Trading","Brainteasers","Probability & Stats"],
    comp_keywords: ["trading","market making","options","simulation","competition"],
    firms: ["Jane Street","Optiver","IMC Trading","SIG","Citadel Securities","Virtu Financial","Hudson River Trading","Jump Trading"],
    milestones: [
      { id:"ms_qt1", label:"Complete probability & statistics foundations",      courses:["m0","m1","m2","m3"] },
      { id:"ms_qt2", label:"Complete derivatives & options sequence",            courses:["f0","f1","f2","f3","f4","f13"] },
      { id:"ms_qt3", label:"Complete applied finance & microstructure",          courses:["f7","f16","f18","c13"] },
      { id:"ms_qt4", label:"Enter a trading competition (IMC, Optiver, SIG)",    courses:[] },
      { id:"ms_qt5", label:"Score 8+/10 on Options & Market Making interviews",  courses:[] },
      { id:"ms_qt6", label:"Network with 5 traders at target firms",             courses:[] },
    ],
  },
  qd: {
    id: "qd",
    title: "Quant Developer / SWE",
    icon: "▣",
    color: "#6366f1",
    desc: "Build low-latency trading infrastructure, execution systems and research tooling in C++ and Python.",
    timeline: "12–18 months",
    courses: ["c0","c3","c4","c8","c9","c10","c15","c16","c20","p0","p1","p2","p3","p4","m0","m1","f22"],
    interview_cats: ["Python & Algorithms","Brainteasers","Probability & Stats"],
    comp_keywords: ["programming","algorithms","competitive","ICPC","HFT","systems"],
    firms: ["Citadel Securities","Hudson River Trading","Optiver","Jump Trading","Squarepoint Capital","Two Sigma","Virtu Financial"],
    milestones: [
      { id:"ms_qd1", label:"Complete computer systems & architecture sequence",  courses:["c3","c4","c8","c15","c16"] },
      { id:"ms_qd2", label:"Complete algorithms & performance engineering",       courses:["c10","c20","p0","p1","p2"] },
      { id:"ms_qd3", label:"Complete parallel & distributed systems",            courses:["c9","c16"] },
      { id:"ms_qd4", label:"Solve 50+ LeetCode medium/hard problems",           courses:[] },
      { id:"ms_qd5", label:"Enter a competitive programming contest",            courses:[] },
      { id:"ms_qd6", label:"Build a live trading system project",                courses:[] },
    ],
  },
  risk: {
    id: "risk",
    title: "Risk Quant",
    icon: "◎",
    color: "#ec4899",
    desc: "Model, measure and manage financial risk — market risk, credit risk and counterparty exposure.",
    timeline: "12–18 months",
    courses: ["m0","m1","m2","m3","m5","f0","f1","f3","f7","f13","f14","f16","f18","ml0","ml1","c1","c7"],
    interview_cats: ["Probability & Stats","Options & Derivatives","ML for Finance"],
    comp_keywords: ["risk","quantitative","finance","portfolio","modelling"],
    firms: ["Goldman Sachs","J.P. Morgan","Morgan Stanley","Barclays","Citadel","AQR Capital","Man Group","Millennium Management"],
    milestones: [
      { id:"ms_rk1", label:"Complete probability & stochastic processes",        courses:["m0","m1","m2","m3","m5","c1"] },
      { id:"ms_rk2", label:"Complete derivatives pricing & risk management",     courses:["f0","f1","f3","f13","f18"] },
      { id:"ms_rk3", label:"Complete econometrics & financial modelling",        courses:["f7","f14","f16","ml0","ml1"] },
      { id:"ms_rk4", label:"Enter a finance modelling competition",              courses:[] },
      { id:"ms_rk5", label:"Score 8+/10 on Probability & Stats interviews",     courses:[] },
      { id:"ms_rk6", label:"Network with 5 risk professionals",                 courses:[] },
    ],
  },
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// MODULE: CAREER ROADMAP
// Personalized career OS — pick a target role, see exactly what to do next
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { OCW, COURSES, COMPETITIONS, PREREQS, INTERNSHIPS, JOBS, SCHEDULES, TREE_EDGES, ROADMAP_TRACKS }
