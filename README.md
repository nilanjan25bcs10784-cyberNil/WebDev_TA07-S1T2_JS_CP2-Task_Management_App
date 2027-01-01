# Task Management App

## Project Submission Guidelines

It's time to put your DOM manipulation skills into practice!

Build your **Task Management App** and submit it to this repository through a **Pull Request (PR)**.

The goal is to demonstrate your understanding of HTML, CSS, JavaScript, and DOM manipulation by building a functional task management application.

---

### Submission Deadline

**Sunday, 3 January 2027, 23:59**

Please make sure your PR is submitted before the deadline.

---

## Required Folder Structure

Each mentee must create a separate folder inside the `submissions/` directory.

Your folder should follow this structure:

```text
submissions/
└── RollNo_Name/
    ├── index.html
    ├── style.css
    └── script.js
```

**Important:**

- Replace `RollNo_Name` (Format: 26BCS100XXX) with your actual roll number and name.
- Keep all your project files inside your own folder.
- Make sure your HTML, CSS, and JavaScript files are properly linked.

---

## How to Submit Your Project

Follow these steps carefully.

### Step 1: Fork the Repository

- Open this repository on GitHub.
- Click the **Fork** button in the top-right corner.
- This will create a copy of the repository under your GitHub account.

### Step 2: Clone Your Fork

Open your terminal and run:

```bash
git clone https://github.com/<your-username>/WebDev_TA07-S1T2_JS_CP2-Task_Management_App.git
cd WebDev_TA07-S1T2_JS_CP2-Task_Management_App
```

Replace `<your-username>` with your GitHub username.

### Step 3: Create a New Branch

Create a separate branch for your submission:

```bash
git checkout -b yourname-rollno
```

Example:

```bash
git checkout -b john_doe-26bcs100xxx
```

### Step 4: Add Your Project Files

Inside the cloned repository:

1. Open the `submissions/` directory.
2. Create your personal folder: `RollNo_Name/`.
3. Add the following files:
   - `index.html`
   - `style.css`
   - `script.js`

### Step 5: Commit and Push Your Changes

Run the following commands:

```bash
git add submissions/RollNo_Name

git commit -m "Add Task Management project - Your Name"

git push origin yourname-rollno
```

Replace the folder name, branch name, and your name with the appropriate values.

### Step 6: Create a Pull Request

- Go to your forked repository on GitHub.
- You should see a **Compare & pull request** button.
- Click it to create a new Pull Request.
- Set the PR title using this format:

```text
RollNo - Name
```

Example:

```text
26BCS100XXX - John Doe
```

- Review your changes and click **Create pull request**.

**Can't find the Compare & pull request button?**

Navigate to the **Pull requests** tab and click **New pull request**. Make sure your fork and submission branch are selected as the source.

---

## Important Guidelines

Please read these rules before submitting:

1. **Individual submissions:** Each mentee must submit their project through their own folder.
2. **Folder restrictions:** Only add or modify files inside your assigned folder under `submissions/`.
3. **No external modifications:** Do not edit the README, existing project files, or anyone else's submission.
4. **Code ownership:** Write and understand your own code. Copy-pasting someone else's implementation is not acceptable.
5. **Code understanding:** You should be able to explain your implementation, DOM manipulation logic, and the features you have built.
6. **Working project:** Test your application before submitting and ensure that all required files are present and correctly linked.

---

## Need to Make Changes After Submitting?

No worries!

If you need to fix something after opening your Pull Request:

1. Make the necessary changes locally.
2. Commit your changes.
3. Push them to the **same branch**.

Your existing Pull Request will automatically update with the latest commits.

**Do not create a new Pull Request for the same submission.**

---

## Final Note

This project is an opportunity to apply what you've learned and get comfortable working with Git, GitHub, and Pull Requests.

- This project, along with the other class project, collectively contributes **10% of the overall project evaluation weightage**.
- Both projects will be considered together for this 10% allocation.

Take this submission seriously, write clean code, test your application, and make sure you understand every feature you've implemented.
