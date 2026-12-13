# AI Usage

## 1. AI Tools Used

I used two AI tools during the development of this application, but for different purposes.

| Tool                            | How I Used It                                                                                                                                                                                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ChatGPT                         | I mainly used ChatGPT as a learning, planning, and problem-solving assistant. I used it to understand technical concepts, break down implementation plans into smaller steps, explore alternative approaches, discuss design and architecture decisions, and investigate possible solutions before implementation. |
| Claude Code (VS Code extension) | I mainly used Claude Code as my implementation assistant. I used it to build features, write and refactor code, generate tests, troubleshoot errors, review implementation plans, and assist with documentation.                                                                                                   |

I separated these responsibilities because using Claude Code for every planning discussion and research step could consume more implementation tokens. Using ChatGPT for planning and learning helped me use Claude Code more efficiently for implementation.

## 2. How I Worked With AI

I followed a process rather than directly asking an AI tool to build an entire feature without understanding it.

First, I discussed the feature requirements and possible implementation approaches with ChatGPT. When I received an implementation plan, I used ChatGPT to break it down further, understand the individual steps, and explore alternative solutions where necessary.

Before proceeding, I also referred to the relevant library documentation, framework documentation, and API information to understand the proposed approach whenever necessary.

If the proposed solution was suitable and aligned with the project requirements, I proceeded with it. Otherwise, I researched alternative approaches, compared their advantages and disadvantages, and selected a more suitable solution.

After understanding the plan, I used Claude Code mainly for implementation. I asked it to explain the changes it made so I could review and understand the code rather than simply accepting generated code.

I generally requested implementation without committing changes. After implementation, I reviewed the changes, tested the features in the Android emulator, and asked for corrections where necessary. I managed the Git commits myself.

I also used ChatGPT to understand errors, learn unfamiliar concepts, and investigate alternative ways of solving problems.

## 3. Examples of Prompts Used

The following are representative examples of prompts used during development. Some are rewritten for clarity, while the original-style examples show how I communicated with the AI tools.

### 3.1 Planning and Understanding

- "Analyse the requirements for this feature and propose a step-by-step implementation plan. Explain the purpose of each step and identify the files that may need to be changed."
- "Break this implementation plan into smaller steps. Explain the technical concepts involved and identify alternative approaches."
- "Before implementing this solution, explain how the relevant library or API works and compare the proposed approach with other possible solutions."

### 3.2 UI and User Experience

- "Review the current screen from a usability perspective. Identify areas where the interface could be more intuitive, interactive, and engaging for users."
- "Change the UI to something like this." (I provided a screenshot of the Cooking Mode design.)
- "Check the registration form's keyboard behaviour. Ensure that input fields remain accessible when the keyboard appears, and explain whether KeyboardAvoidingView is needed."

### 3.3 API and Performance

- "The current approach makes separate requests for all recipe categories. Analyse the API usage and suggest a more efficient approach that reduces unnecessary network requests and data usage."
- "Implement category-based loading so that the application initially loads a smaller group of categories and fetches additional groups as the user scrolls."

### 3.4 Implementation and Code Review

- "Build the category row with a See All option. Don't commit the changes. Explain what you did."
- "Implement this feature according to the agreed plan. Do not commit the changes. After implementation, explain what you changed, why you changed it, and how I can test it."
- "Review the implementation against the original requirements and documentation. Identify incorrect assumptions, unnecessary code, and possible improvements."

## 4. My Own Decisions and Contributions

Although AI tools assisted with planning and implementation, I made several important decisions based on my own observations and understanding of the application.

### 4.1 Improving the UI and User Experience

During the initial AI-assisted development, I felt that the suggested UI was not sufficiently usable or interactive. I was concerned that users might not find the experience interesting enough to keep returning to the application.

To improve the design, I explored recipe application designs in the Figma Community to understand different UI approaches. I also used Google's Stitch AI UI tool to generate a design based on the ideas I had in mind.

I then brought the generated design into Figma, made further corrections and adjustments, and used the refined design as the basis for changing the application's layout.

This process helped me move beyond simply accepting the initial AI-generated UI and make design decisions based on the user experience I wanted to achieve.

### 4.2 Creating the Surprise Me Feature

I wanted the application to feel more interesting and encourage users to explore recipes instead of only searching for something specific.

I came up with the idea of adding a random recipe selection feature called **Surprise Me**. The intention was to make recipe discovery feel more like a fun, curiosity-driven experience and give users another reason to explore the application.

This feature idea came from my own thinking about user engagement rather than the initial AI-generated implementation plan. I later used AI assistance to discuss and implement the technical solution.

### 4.3 Creating Cooking Mode

I also came up with the idea for Cooking Mode myself.

While cooking, users can sometimes forget whether they have completed a particular step. For example, someone might wonder, "Did I already add the salt?"

To address this problem, I decided to introduce a step-by-step cooking experience where users can follow recipe instructions one step at a time and keep track of their progress.

This feature was not part of the initial AI-generated plan. I identified the usability problem and decided to implement a solution for it.

### 4.4 Adding Search Functionality

I also decided to add a search bar to make it easier for users to find recipes directly by name instead of having to browse through categories every time.

### 4.5 Changing the Application Logo

The initial logo was AI-generated. However, I felt that it was not suitable for the application's branding and did not provide the brand identity I wanted.

I supplied the logo images and directed the changes I wanted, including removing the background, matching the application colours, adjusting the ring thickness, and using a white plate.

Claude Code applied these changes using image-processing scripts. I then used the updated logo in the application instead of keeping the original AI-generated version.

### 4.6 Optimising Recipe Category Requests

One important example of evaluating and changing an AI-proposed solution was the implementation of the All Recipes category loading.

Initially, the proposed approach was to make separate API requests for all 14 recipe categories when loading the complete recipe list.

I felt that requesting all categories at once could result in unnecessarily high network usage and data consumption, especially for mobile users.

I raised this concern and discussed a more efficient approach with ChatGPT. After further breaking down the implementation plan, I brought the approach to Claude Code for implementation.

Claude Code suggested using infinite scrolling instead of Previous/Next buttons to load additional groups. I compared the approaches and agreed with the infinite-scrolling approach.

The application now loads an initial group of three categories and fetches additional groups as the user scrolls. This reduces the number of recipe-list requests made when opening the Home screen from 14 to 3.

This was an example of identifying a performance concern, researching alternatives, and making an implementation decision instead of directly accepting the initial AI-proposed solution.

## 5. What I Checked, Corrected, or Rejected

I did not accept every AI suggestion without checking it. Some examples include:

1. **Test account:** I initially wanted to display my own credentials in the README. However, AI explained that the DummyJSON registration endpoint does not create persistent accounts that can be used for authentication. I therefore decided to use the official working test account, `emilys`, and include it in the README.

2. **Recipe loading:** I did not use the initial approach of making 14 separate category requests. I raised the data-usage concern and discussed category batching with ChatGPT. Claude Code later suggested infinite scrolling instead of Previous/Next buttons, which I approved after comparing the approaches.

3. **Surprise Me:** I did not cache the random API response. Instead, the offline version selects from recipe details already saved locally.

4. **Documentation:** I reviewed the technical claims in the README and corrected inaccurate request counts and offline behaviour descriptions.

5. **Git changes:** Claude Code once staged a file deletion by mistake while checking files. It reported the mistake and immediately unstaged the file. I make the commits myself and review the staged changes before committing.

6. **UI issues:** During emulator testing, I identified the LogBox warning hiding the bottom tab bar and several layout problems, including spacing and header-size issues. I also requested a keyboard behaviour audit, which identified fields being covered by the keyboard on the Register and Search screens. These issues were investigated and corrected.

### Testing and Verification

AI assistance was also used to generate and improve most of the Jest tests. I reviewed the tests and ran them to verify the application behaviour.

I regularly used TypeScript, ESLint, Jest, and Android build checks during development. I also manually tested the main features, including offline behaviour.

The final Jest suite passed with 175 tests when run serially using:

`npm test -- --runInBand`

## 6. AI Assistance With Documentation

The README was also prepared with AI assistance.

I used ChatGPT to help draft and organise the README content, including the feature descriptions, setup instructions, and technical explanations. I then used Claude Code to review the document against the actual project implementation over several rounds.

I checked and corrected technical details such as API request counts, offline behaviour, caching, and implementation decisions. The final documentation was reviewed to ensure that it reflected the actual application rather than simply repeating AI-generated descriptions.

This AI Usage document was also prepared with AI assistance. I provided the details of how I used the tools and the decisions I made, and used ChatGPT to organise and refine the explanation.

## 7. What I Did Myself

- Identified application improvements based on my observations of the user experience.
- Decided which features to include and how they should improve the application.
- Explored recipe application designs in the Figma Community.
- Used Stitch to generate a UI design based on my ideas and refined it using Figma.
- Came up with the ideas for Surprise Me and Cooking Mode.
- Decided to add recipe search functionality.
- Supplied the logo design and directed the changes needed to make it suitable for the application's branding.
- Evaluated AI-proposed implementation plans and researched alternative approaches.
- Raised concerns about unnecessary API requests and helped decide on a more efficient loading approach.
- Reviewed implementation changes and tested the application using the Android emulator.
- Reviewed AI-assisted tests and ran the test suite.
- Captured the application screenshots for the README.
- Reviewed Git changes and managed the commits.

## 8. What I Learned

Through this project, I improved my understanding of:

- **API integration and caching:** How RTK Query manages API requests and how cached responses can help reduce unnecessary network requests.
- **Secure and local storage:** The difference between storing sensitive session information using Keychain and storing application data such as favourites and cached responses using MMKV.
- **Offline-first development:** How a mobile application can continue providing useful functionality when the internet connection is unavailable.
- **Performance optimisation:** Why requesting all available data at once may not be suitable for mobile applications and how category-based batching can improve network efficiency.
- **User experience:** Why usability, interaction, visual design, and giving users a reason to return are important when developing a mobile application.
- **Working with AI tools:** How to use AI as a development assistant while independently reviewing its suggestions, understanding the implementation, and making technical decisions.

## 9. Declaration

I understand the code in this repository and can explain how its main features work. AI tools were used as development and learning assistants. I reviewed the proposed solutions, made implementation decisions, and tested the changes before including them in the project.
