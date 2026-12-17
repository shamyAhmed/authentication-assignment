# AI usage

AI is a powerful tool, but it's nondeterministic: what I find useful and helpful isn't what the next person is going to find helpful. It depends on how you use it and what you expect it to do. To me it isn't about prompts, it's about attention to detail, and using AI to catch what humans usually miss.

My usual workflow starts with an idea, like in this project, then verifying that idea with AI, building it with AI, and verifying later that it really conforms to my ideas.

The project started with Claude Design. I used the tool to make a design for the project. I had an idea to take the game The Witcher 3 as an inspiration for the design, and after a few prompts and going back and forth, I had a design.

Next was setting up the project. Giving the AI clear restrictions and general rules is essential. For me it was simple, since the scope of this assignment is trivial, but in a complex environment, files like CLAUDE.md shouldn't contain such specific instructions.

Later came the design of the frontend and backend. I chose environments and tools I'm already used to working with, like Passport for example. For whatever I'm not completely comfortable with (like MongoDB, since I usually build with relational databases), I relied on Claude to confirm my design ideas. Those ideas are usually heavily influenced by my mental model, so I tried to confirm that I had the right mental model of document databases before moving on.

**What I had to correct.** Nothing structural. I gave the AI a clear design and clear rules before building, so the plan held from start to finish. Things usually go wrong when AI gets a general task; here the problem was thought through first, and the task is simple enough that clear instructions keep the model on track. What changed along the way were details found by testing and review rather than wrong directions: the light around the active runes was tuned twice by eye, and a form reset that left a password in a hidden page was caught in the browser and reworked. That's the part I value most: AI catching the details a person would miss.

Using AI, to me, isn't just about getting to the outcome. There usually isn't a correct answer, and you have to make certain tradeoffs. The real benefit of using AI comes when you learn those tradeoffs, and you, the engineer, make an informed decision.
