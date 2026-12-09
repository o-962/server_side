/* Chapter 5: SQL Server, Stored Procedures, ADO.NET, full CRUD project. Source: chapter#5.pdf (pages 1-68). */
window.COURSE.chapters.push({
  id: 'ch5', label: 'Chapter 5',
  title: 'SQL Server, Stored Procedures and ADO.NET (CRUD project)',
  blurb: 'Tables, keys, SQL queries, JOIN, stored procedures, ADO.NET objects, and the full Student CRUD app with StudentDAL.',
  lessons: [
  /* ------------------------------------------------------------ */
  {
    id: 'c5l1', t: 'Databases, tables, Primary Key, Foreign Key', src: 'Chapter 5, pages 2-5',
    body: [`
<p>A <b>database</b> is a collection of organized data. A <b>table</b> stores data in rows and columns.</p>`,
K`
CREATE DATABASE UniversityDB;`,
K`
CREATE TABLE Students
(
    StudentId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100),
    Age INT,
    DepartmentId INT
);`,
`<div class="tbl"><table><thead><tr><th>Keyword</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>CREATE TABLE</code></td><td>Creates a table</td></tr>
<tr><td><code>INT</code></td><td>Integer</td></tr>
<tr><td><code>PRIMARY KEY</code></td><td>Uniquely identifies each record (two students cannot share a StudentId)</td></tr>
<tr><td><code>IDENTITY(1,1)</code></td><td>Auto-generates IDs: start at 1, add 1</td></tr>
<tr><td><code>NVARCHAR(100)</code></td><td>Text up to 100 characters (Unicode)</td></tr>
<tr><td><code>NOT NULL</code></td><td>Value is required</td></tr>
</tbody></table></div>
<h4>Foreign Key: a relation between two tables</h4>`,
K`
CREATE TABLE Departments
(
    DepartmentId INT PRIMARY KEY,
    DepartmentName VARCHAR(50) NOT NULL
);`,
K`
CREATE TABLE Students
(
    StudentId INT PRIMARY KEY IDENTITY(1,1),
    Name VARCHAR(50) NOT NULL,
    DepartmentId INT,

    FOREIGN KEY (DepartmentId)
    REFERENCES Departments(DepartmentId)
);`,
`<p><code>Departments.DepartmentId</code> is the Primary Key. <code>Students.DepartmentId</code> is the Foreign Key. Every student belongs to a department.</p>
<p><b>SSMS</b> (SQL Server Management Studio) is a graphical tool to create databases, tables, write queries, create stored procedures, and view relationships.</p>`],
    syntax: [
      ['CREATE DATABASE UniversityDB;', 'New database.'],
      ['StudentId INT PRIMARY KEY IDENTITY(1,1),', 'Auto-number primary key.'],
      ['Name NVARCHAR(100),', 'Text column. Commas between columns, none after the last.'],
      ['DepartmentName VARCHAR(50) NOT NULL', 'Required text.'],
      ['FOREIGN KEY (DepartmentId) REFERENCES Departments(DepartmentId)', 'Link to the other table.'],
    ],
    write: [
      { q: 'Create the <b>Departments</b> table (DepartmentId INT primary key, DepartmentName VARCHAR(50) not null) and the <b>Students</b> table (StudentId INT PK identity, Name VARCHAR(50) not null, DepartmentId INT, foreign key to Departments).', a: K`
CREATE TABLE Departments
(
    DepartmentId INT PRIMARY KEY,
    DepartmentName VARCHAR(50) NOT NULL
);

CREATE TABLE Students
(
    StudentId INT PRIMARY KEY IDENTITY(1,1),
    Name VARCHAR(50) NOT NULL,
    DepartmentId INT,

    FOREIGN KEY (DepartmentId)
    REFERENCES Departments(DepartmentId)
);` },
      { q: 'Create database UniversityDB, then a Students table with StudentId (INT, PK, identity 1,1), Name NVARCHAR(100), Age INT, DepartmentId INT.', a: K`
CREATE DATABASE UniversityDB;

CREATE TABLE Students
(
    StudentId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100),
    Age INT,
    DepartmentId INT
);` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l2', t: 'SQL: DDL and DML (INSERT, SELECT, UPDATE, DELETE)', src: 'Chapter 5, pages 6-9',
    body: [`
<p><b>SQL</b> = Structured Query Language.</p>
<div class="tbl"><table><thead><tr><th>DDL (structure)</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>CREATE</code></td><td>Create objects</td></tr><tr><td><code>ALTER</code></td><td>Modify objects</td></tr>
<tr><td><code>DROP</code></td><td>Delete objects</td></tr><tr><td><code>TRUNCATE</code></td><td>Remove all rows from a table</td></tr>
</tbody></table></div>`,
K`
ALTER TABLE Students ADD Email NVARCHAR(150);`,
`<div class="tbl"><table><thead><tr><th>CRUD</th><th>DML command</th><th>Purpose</th></tr></thead><tbody>
<tr><td>Create</td><td><code>INSERT</code></td><td>Add a record</td></tr><tr><td>Read</td><td><code>SELECT</code></td><td>Retrieve records</td></tr>
<tr><td>Update</td><td><code>UPDATE</code></td><td>Modify a record</td></tr><tr><td>Delete</td><td><code>DELETE</code></td><td>Remove a record</td></tr>
</tbody></table></div>
<h4>INSERT (several rows at once)</h4>`,
K`
INSERT INTO Departments (DepartmentId, DepartmentName)
VALUES
(1, 'Cyber Security'),
(2, 'Software Engineering');

INSERT INTO Students (StudentId, Name, DepartmentId, Email)
VALUES
(1, 'Ahmad', 1, 'Ahmad@gmail.com'),
(2, 'Sara', 2, 'Sara@gmail.com'),
(3, 'Omar', 1, 'Omar@gmail.com');`,
`<p class="small muted">(The slide had a typo with extra quotes in the emails; this is the correct version.)</p><h4>SELECT</h4>`,
K`
SELECT *
FROM Students;

SELECT *
FROM Students
WHERE StudentId = 1;

SELECT *
FROM Students
WHERE Age > 20;

SELECT *
FROM Students
ORDER BY Name ASC;`,
`<h4>UPDATE and DELETE</h4>`,
K`
UPDATE Students
SET
    Name = 'Ahmad Ali',
    Age = 23
WHERE StudentId = 1;

DELETE FROM Students
WHERE StudentId = 1;`,
`<div class="trap">Always use a <code>WHERE</code> condition with UPDATE and DELETE. Without it, <b>every row</b> is changed or deleted. Text values use <b>single quotes</b> 'Ahmad' in SQL.</div>`],
    syntax: [
      ['ALTER TABLE Students ADD Email NVARCHAR(150);', 'Add a column.'],
      ['INSERT INTO Table (Col1, Col2) VALUES (1, \'x\'), (2, \'y\');', 'Insert rows. Text in single quotes.'],
      ['SELECT * FROM Students WHERE StudentId = 1;', 'One row.'],
      ['SELECT * FROM Students ORDER BY Name ASC;', 'Sort (ASC / DESC).'],
      ['UPDATE Students SET Name = \'Ahmad Ali\', Age = 23 WHERE StudentId = 1;', 'Change values. Commas between SETs.'],
      ['DELETE FROM Students WHERE StudentId = 1;', 'Delete one row.'],
    ],
    write: [
      { q: 'Insert departments (1 Cyber Security, 2 Software Engineering), then insert students Ahmad (1, dept 1), Sara (2, dept 2), Omar (3, dept 1) with columns StudentId, Name, DepartmentId, Email (Name@gmail.com).', a: K`
INSERT INTO Departments (DepartmentId, DepartmentName)
VALUES
(1, 'Cyber Security'),
(2, 'Software Engineering');

INSERT INTO Students (StudentId, Name, DepartmentId, Email)
VALUES
(1, 'Ahmad', 1, 'Ahmad@gmail.com'),
(2, 'Sara', 2, 'Sara@gmail.com'),
(3, 'Omar', 1, 'Omar@gmail.com');` },
      { q: 'Write 4 SELECT queries: all students; student with StudentId 1; students older than 20; all students sorted by Name ascending.', a: K`
SELECT *
FROM Students;

SELECT *
FROM Students
WHERE StudentId = 1;

SELECT *
FROM Students
WHERE Age > 20;

SELECT *
FROM Students
ORDER BY Name ASC;` },
      { q: 'Update student 1 to Name "Ahmad Ali" and Age 23. Then delete student 1. Then add an Email NVARCHAR(150) column to Students.', a: K`
UPDATE Students
SET
    Name = 'Ahmad Ali',
    Age = 23
WHERE StudentId = 1;

DELETE FROM Students
WHERE StudentId = 1;

ALTER TABLE Students ADD Email NVARCHAR(150);` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l3', t: 'JOIN, aggregate functions, SQL variables (parameters)', src: 'Chapter 5, pages 9-10',
    body: [`
<h4>INNER JOIN</h4><p>Combine rows from related tables: show the student name with the department name.</p>`,
K`
SELECT
    Students.StudentId,
    Students.Name,
    Students.Age,
    Departments.DepartmentName
FROM Students
INNER JOIN Departments
ON Students.DepartmentId =
    Departments.DepartmentId;`,
`<p>Result: Ahmad · Cyber Security, Sara · Software Engineering, Omar · Cyber Security.</p>
<h4>Aggregate functions</h4>
<div class="tbl"><table><thead><tr><th>Function</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>COUNT()</code></td><td>Count records</td></tr><tr><td><code>SUM()</code></td><td>Total</td></tr><tr><td><code>AVG()</code></td><td>Average</td></tr><tr><td><code>MAX()</code> / <code>MIN()</code></td><td>Maximum / minimum</td></tr>
</tbody></table></div>`,
K`
SELECT COUNT(*) FROM Students;

SELECT AVG(Age) FROM Students;

SELECT MAX(Age) FROM Students;`,
`<h4>SQL parameters (variables)</h4><p>Instead of a fixed value, use a variable. In ADO.NET the application supplies the value.</p>`,
K`
DECLARE @StudentId INT;

SET @StudentId = 1;

SELECT *
FROM Students
WHERE StudentId = @StudentId;`],
    syntax: [
      ['SELECT A.Col, B.Col FROM A INNER JOIN B ON A.Key = B.Key;', 'Join two tables.'],
      ['SELECT COUNT(*) FROM Students;', 'Number of rows.'],
      ['SELECT AVG(Age) FROM Students;', 'Average.'],
      ['DECLARE @StudentId INT;', 'Declare a variable (starts with @).'],
      ['SET @StudentId = 1;', 'Give it a value.'],
    ],
    write: [
      { q: 'Write the INNER JOIN query showing StudentId, Name, Age from Students and DepartmentName from Departments (use full table names).', a: K`
SELECT
    Students.StudentId,
    Students.Name,
    Students.Age,
    Departments.DepartmentName
FROM Students
INNER JOIN Departments
ON Students.DepartmentId =
    Departments.DepartmentId;` },
      { q: 'Declare an INT variable @StudentId, set it to 1, and select the student with that id. Then write the 3 aggregate queries: count, average age, max age.', a: K`
DECLARE @StudentId INT;

SET @StudentId = 1;

SELECT *
FROM Students
WHERE StudentId = @StudentId;

SELECT COUNT(*) FROM Students;

SELECT AVG(Age) FROM Students;

SELECT MAX(Age) FROM Students;` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l4', t: 'Stored Procedures 1: create, EXEC, parameters, defaults', src: 'Chapter 5, pages 11-14',
    body: [`
<p>A <b>Stored Procedure</b> is a precompiled group of SQL statements stored in the database. It can take parameters, run queries, insert/update/delete, and return results.</p>
<p><b>Why:</b> 1. Code reusability · 2. Security (control who can execute) · 3. Performance (execution plans reused) · 4. Maintainability · 5. Reduced network traffic (send a name + parameters).</p>`,
K`
CREATE DATABASE UniversityDB;
GO

USE UniversityDB;
GO

CREATE TABLE Students
(
    StudentID INT PRIMARY KEY,
    StudentName VARCHAR(50) NOT NULL,
    Age INT,
    Major VARCHAR(50),
    GPA DECIMAL(3,2)
);

INSERT INTO Students
VALUES
(1, 'Ahmad', 22, 'Cyber Security', 3.50),
(2, 'Sara', 21, 'Software Engineering', 3.80),
(3, 'Omar', 23, 'Computer Science', 2.90),
(4, 'Lina', 20, 'Cyber Security', 3.90);`,
`<p><code>DECIMAL(3,2)</code> = 3 digits total, 2 after the point (e.g. 3.50).</p><h4>No parameters</h4>`,
K`
CREATE PROCEDURE GetAllStudents
AS
BEGIN
    SELECT *
    FROM Students;
END;

EXEC GetAllStudents;
EXECUTE GetAllStudents;`,
`<p><code>CREATE PROCEDURE</code> creates it · <code>AS</code> starts the definition · <code>BEGIN ... END</code> is the body · <code>EXEC</code> runs it.</p><h4>One input parameter</h4>`,
K`
CREATE PROCEDURE GetStudentByID
    @StudentID INT
AS
BEGIN
    SELECT *
    FROM Students
    WHERE StudentID = @StudentID;
END;

EXEC GetStudentByID @StudentID = 2;
EXEC GetStudentByID 2;`,
`<p>Parameters start with <code>@</code> and go <b>between the name and AS</b>. You can call by name (<code>@StudentID = 2</code>) or by position (<code>2</code>).</p><h4>Multiple parameters</h4>`,
K`
CREATE PROCEDURE GetStudentsByMajorAndGPA
    @Major VARCHAR(50),
    @MinGPA DECIMAL(3,2)
AS
BEGIN
    SELECT StudentID, StudentName, Major, GPA
    FROM Students
    WHERE Major = @Major
      AND GPA >= @MinGPA;
END;

EXEC GetStudentsByMajorAndGPA
    @Major = 'Cyber Security',
    @MinGPA = 3.50;`,
`<h4>Default parameter value</h4>`,
K`
CREATE PROCEDURE GetStudentsByGPA
    @MinGPA DECIMAL(3,2) = 3.00
AS
BEGIN
    SELECT *
    FROM Students
    WHERE GPA >= @MinGPA;
END;

EXEC GetStudentsByGPA;
EXEC GetStudentsByGPA @MinGPA = 3.80;`],
    syntax: [
      ['CREATE PROCEDURE Name AS BEGIN ... END;', 'Procedure skeleton.'],
      ['CREATE PROCEDURE GetStudentByID @StudentID INT AS BEGIN ... END;', 'Parameters before AS.'],
      ['@Major VARCHAR(50), @MinGPA DECIMAL(3,2)', 'Several parameters: commas.'],
      ['@MinGPA DECIMAL(3,2) = 3.00', 'Default value.'],
      ['EXEC GetStudentByID @StudentID = 2;', 'Run with a named parameter.'],
      ['EXEC GetStudentByID 2;', 'Run with a positional parameter.'],
      ['GO / USE UniversityDB;', 'Batch separator / select the database.'],
    ],
    write: [
      { q: 'Create database UniversityDB (with GO), USE it, create the Students table (StudentID INT PK, StudentName VARCHAR(50) not null, Age INT, Major VARCHAR(50), GPA DECIMAL(3,2)) and insert the 4 students (Ahmad, Sara, Omar, Lina).', a: K`
CREATE DATABASE UniversityDB;
GO

USE UniversityDB;
GO

CREATE TABLE Students
(
    StudentID INT PRIMARY KEY,
    StudentName VARCHAR(50) NOT NULL,
    Age INT,
    Major VARCHAR(50),
    GPA DECIMAL(3,2)
);

INSERT INTO Students
VALUES
(1, 'Ahmad', 22, 'Cyber Security', 3.50),
(2, 'Sara', 21, 'Software Engineering', 3.80),
(3, 'Omar', 23, 'Computer Science', 2.90),
(4, 'Lina', 20, 'Cyber Security', 3.90);` },
      { q: 'Create <b>GetStudentByID</b> with one INT parameter, and execute it for id 2 using a named parameter.', a: K`
CREATE PROCEDURE GetStudentByID
    @StudentID INT
AS
BEGIN
    SELECT *
    FROM Students
    WHERE StudentID = @StudentID;
END;

EXEC GetStudentByID @StudentID = 2;` },
      { q: 'Create <b>GetStudentsByMajorAndGPA</b> (@Major VARCHAR(50), @MinGPA DECIMAL(3,2)) selecting StudentID, StudentName, Major, GPA where major matches and GPA >= min. Execute it for Cyber Security and 3.50.', a: K`
CREATE PROCEDURE GetStudentsByMajorAndGPA
    @Major VARCHAR(50),
    @MinGPA DECIMAL(3,2)
AS
BEGIN
    SELECT StudentID, StudentName, Major, GPA
    FROM Students
    WHERE Major = @Major
      AND GPA >= @MinGPA;
END;

EXEC GetStudentsByMajorAndGPA
    @Major = 'Cyber Security',
    @MinGPA = 3.50;` },
      { q: 'Create <b>GetStudentsByGPA</b> with @MinGPA defaulting to 3.00, then execute it without a parameter and with 3.80.', a: K`
CREATE PROCEDURE GetStudentsByGPA
    @MinGPA DECIMAL(3,2) = 3.00
AS
BEGIN
    SELECT *
    FROM Students
    WHERE GPA >= @MinGPA;
END;

EXEC GetStudentsByGPA;
EXEC GetStudentsByGPA @MinGPA = 3.80;` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l5', t: 'Stored Procedures 2: INSERT, UPDATE, DELETE, OUTPUT, IF, ALTER, JOIN', src: 'Chapter 5, pages 15-20',
    body: [`
<h4>INSERT</h4>`,
K`
CREATE PROCEDURE AddStudent
    @StudentID INT,
    @StudentName VARCHAR(50),
    @Age INT,
    @Major VARCHAR(50),
    @GPA DECIMAL(3,2)
AS
BEGIN
    INSERT INTO Students
    VALUES
    (@StudentID, @StudentName, @Age, @Major, @GPA);
END;

EXEC AddStudent
    @StudentID = 5,
    @StudentName = 'Khaled',
    @Age = 22,
    @Major = 'Computer Science',
    @GPA = 3.60;`,
`<h4>UPDATE and DELETE</h4>`,
K`
CREATE PROCEDURE UpdateStudentGPA
    @StudentID INT,
    @NewGPA DECIMAL(3,2)
AS
BEGIN
    UPDATE Students
    SET GPA = @NewGPA
    WHERE StudentID = @StudentID;
END;

EXEC UpdateStudentGPA
    @StudentID = 1,
    @NewGPA = 3.90;

CREATE PROCEDURE DeleteStudent
    @StudentID INT
AS
BEGIN
    DELETE FROM Students
    WHERE StudentID = @StudentID;
END;

EXEC DeleteStudent @StudentID = 3;`,
`<h4>OUTPUT parameter</h4><p>Returns a value back to the caller. You must <code>DECLARE</code> a variable and pass it with <code>OUTPUT</code> in both places.</p>`,
K`
CREATE PROCEDURE GetStudentCount
    @TotalStudents INT OUTPUT
AS
BEGIN
    SELECT @TotalStudents = COUNT(*)
    FROM Students;
END;

DECLARE @Count INT;
EXEC GetStudentCount
    @TotalStudents = @Count OUTPUT;
SELECT @Count AS TotalStudents;`,
`<h4>IF ... ELSE</h4>`,
K`
CREATE PROCEDURE CheckStudentResult
    @StudentID INT
AS
DECLARE @StudentGPA DECIMAL(3,2);
BEGIN
    SELECT @StudentGPA = GPA
    FROM Students
    WHERE StudentID = @StudentID;
    IF @StudentGPA IS NULL
        PRINT 'Student not found';
    ELSE IF @StudentGPA >= 2.00
        PRINT 'Student Passed';
    ELSE
        PRINT 'Student Failed';
END;

EXEC CheckStudentResult 1;`,
`<h4>ALTER, DROP, check existence</h4>`,
K`
ALTER PROCEDURE GetAllStudents
AS
BEGIN
    SELECT StudentID, StudentName, GPA
    FROM Students
    ORDER BY GPA DESC;
END;

DROP PROCEDURE GetAllStudents;

SELECT *
FROM sys.procedures
WHERE name = 'GetAllStudents';`,
`<div class="tbl"><table><thead><tr><th>Feature</th><th>Stored Procedure</th><th>Function</th></tr></thead><tbody>
<tr><td>Created using</td><td><code>CREATE PROCEDURE</code></td><td><code>CREATE FUNCTION</code></td></tr>
<tr><td>Execution</td><td><code>EXEC</code></td><td><code>SELECT</code></td></tr>
<tr><td>Parameters</td><td>Input and Output</td><td>Input</td></tr>
<tr><td>INSERT/UPDATE/DELETE</td><td>Yes</td><td>Cannot modify database state (ordinary UDFs)</td></tr>
<tr><td>Return value</td><td>Result sets, output params, return status</td><td>Scalar or table value</td></tr>
<tr><td>Used in SELECT</td><td>No</td><td>Yes</td></tr>
</tbody></table></div>
<h4>Stored procedure with JOIN (table aliases S and D)</h4>`,
K`
CREATE TABLE Departments
(
    DepartmentID INT PRIMARY KEY,
    DepartmentName VARCHAR(50)
);

CREATE PROCEDURE GetStudentsWithDepartments
AS
BEGIN
    SELECT
        S.StudentID,
        S.StudentName,
        D.DepartmentName
    FROM Students S
    INNER JOIN Departments D
        ON S.DepartmentID = D.DepartmentID;
END;

EXEC GetStudentsWithDepartments;`],
    syntax: [
      ['INSERT INTO Students VALUES (@StudentID, @StudentName, @Age, @Major, @GPA);', 'Insert from parameters.'],
      ['UPDATE Students SET GPA = @NewGPA WHERE StudentID = @StudentID;', 'Update one row.'],
      ['@TotalStudents INT OUTPUT', 'Output parameter.'],
      ['SELECT @TotalStudents = COUNT(*) FROM Students;', 'Put a result into a variable.'],
      ['DECLARE @Count INT; EXEC Proc @TotalStudents = @Count OUTPUT; SELECT @Count AS TotalStudents;', 'Call and read the output.'],
      ['IF @StudentGPA IS NULL PRINT \'...\'; ELSE IF ... ELSE ...', 'Conditions in T-SQL.'],
      ['ALTER PROCEDURE / DROP PROCEDURE', 'Modify / delete a procedure.'],
      ['SELECT * FROM sys.procedures WHERE name = \'GetAllStudents\';', 'Check it exists.'],
      ['FROM Students S INNER JOIN Departments D ON S.DepartmentID = D.DepartmentID', 'Join with aliases.'],
    ],
    write: [
      { q: 'Create <b>AddStudent</b> with the 5 parameters and an INSERT, then execute it for Khaled (5, 22, Computer Science, 3.60).', a: K`
CREATE PROCEDURE AddStudent
    @StudentID INT,
    @StudentName VARCHAR(50),
    @Age INT,
    @Major VARCHAR(50),
    @GPA DECIMAL(3,2)
AS
BEGIN
    INSERT INTO Students
    VALUES
    (@StudentID, @StudentName, @Age, @Major, @GPA);
END;

EXEC AddStudent
    @StudentID = 5,
    @StudentName = 'Khaled',
    @Age = 22,
    @Major = 'Computer Science',
    @GPA = 3.60;` },
      { q: 'Create <b>UpdateStudentGPA</b> (@StudentID, @NewGPA) and <b>DeleteStudent</b> (@StudentID).', a: K`
CREATE PROCEDURE UpdateStudentGPA
    @StudentID INT,
    @NewGPA DECIMAL(3,2)
AS
BEGIN
    UPDATE Students
    SET GPA = @NewGPA
    WHERE StudentID = @StudentID;
END;

CREATE PROCEDURE DeleteStudent
    @StudentID INT
AS
BEGIN
    DELETE FROM Students
    WHERE StudentID = @StudentID;
END;` },
      { q: 'Create <b>GetStudentCount</b> with an OUTPUT parameter @TotalStudents, then declare @Count, execute it and select the value AS TotalStudents.', a: K`
CREATE PROCEDURE GetStudentCount
    @TotalStudents INT OUTPUT
AS
BEGIN
    SELECT @TotalStudents = COUNT(*)
    FROM Students;
END;

DECLARE @Count INT;
EXEC GetStudentCount
    @TotalStudents = @Count OUTPUT;
SELECT @Count AS TotalStudents;` },
      { q: 'Create <b>CheckStudentResult</b> (@StudentID) that reads the GPA into @StudentGPA and prints "Student not found" if null, "Student Passed" if >= 2.00, else "Student Failed".', a: K`
CREATE PROCEDURE CheckStudentResult
    @StudentID INT
AS
DECLARE @StudentGPA DECIMAL(3,2);
BEGIN
    SELECT @StudentGPA = GPA
    FROM Students
    WHERE StudentID = @StudentID;
    IF @StudentGPA IS NULL
        PRINT 'Student not found';
    ELSE IF @StudentGPA >= 2.00
        PRINT 'Student Passed';
    ELSE
        PRINT 'Student Failed';
END;` },
      { q: 'Create <b>GetStudentsWithDepartments</b> that joins Students S and Departments D and returns StudentID, StudentName, DepartmentName. Then ALTER GetAllStudents to return StudentID, StudentName, GPA ordered by GPA descending.', a: K`
CREATE PROCEDURE GetStudentsWithDepartments
AS
BEGIN
    SELECT
        S.StudentID,
        S.StudentName,
        D.DepartmentName
    FROM Students S
    INNER JOIN Departments D
        ON S.DepartmentID = D.DepartmentID;
END;

ALTER PROCEDURE GetAllStudents
AS
BEGIN
    SELECT StudentID, StudentName, GPA
    FROM Students
    ORDER BY GPA DESC;
END;` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l6', t: 'ADO.NET objects: SqlConnection, SqlCommand, SqlDataReader, ...', src: 'Chapter 5, pages 21-26',
    body: [`
<p><b>ADO.NET</b> is Microsoft's data-access technology that lets .NET apps talk to databases. <b>Entity Framework</b> (EF Core) is an ORM that hides SQL behind C# objects and LINQ. In this course we do <b>NOT</b> use EF: we use ADO.NET, SQL, stored procedures, SqlConnection, SqlCommand, SqlDataReader, SqlParameter.</p>
<h4>Install the provider</h4>`,
K`
Install-Package Microsoft.Data.SqlClient

dotnet add package Microsoft.Data.SqlClient

using Microsoft.Data.SqlClient;`,
`<h4>A. SqlConnection: connect to SQL Server</h4>`,
K`
string connectionString =
    "Server=.;Database=UniversityDB;Trusted_Connection=True;TrustServerCertificate=True;";
using SqlConnection con =
    new SqlConnection(connectionString);
con.Open();`,
`<p><code>Server=.</code> local machine · <code>Database=</code> DB name · <code>Trusted_Connection=True</code> Windows authentication · <code>TrustServerCertificate=True</code> trust the dev certificate · <code>Open()</code> opens it.</p>
<h4>B. SqlCommand + C. SqlDataReader</h4>`,
K`
string sql = "SELECT * FROM Students";
using SqlConnection con =
    new SqlConnection(connectionString);
using SqlCommand cmd =
    new SqlCommand(sql, con);
con.Open();
using SqlDataReader reader = cmd.ExecuteReader();

while (reader.Read())
{
    int id = reader.GetInt32(0);
    string name = reader.GetString(1);
    int age = reader.GetInt32(2);
    Console.WriteLine(name);
}`,
`<p><code>Read()</code> moves to the next row (false when no more rows). <code>GetInt32(0)</code> reads column 0.</p>
<h4>D. SqlDataAdapter + DataTable</h4><p>A <b>DataTable</b> is an in-memory table (rows and columns). Needs <code>using System.Data;</code></p>`,
K`
DataTable dt = new DataTable();

using SqlDataAdapter da =
    new SqlDataAdapter(cmd);

da.Fill(dt);`,
`<div class="tbl"><table><thead><tr><th>Method</th><th>Purpose</th><th>Example</th></tr></thead><tbody>
<tr><td><code>ExecuteReader()</code></td><td>Returns multiple rows</td><td>SELECT</td></tr>
<tr><td><code>ExecuteNonQuery()</code></td><td>INSERT, UPDATE, DELETE (returns rows affected)</td><td>INSERT</td></tr>
<tr><td><code>ExecuteScalar()</code></td><td>Returns one value</td><td>COUNT(*)</td></tr>
</tbody></table></div>`,
K`
SqlDataReader reader = cmd.ExecuteReader();

int rows = cmd.ExecuteNonQuery();

int count = (int)cmd.ExecuteScalar();`,
`<div class="trap"><b>Always use SQL parameters</b>, never concatenate user input into SQL. Parameters help prevent <b>SQL injection</b>.</div>`,
K`
cmd.CommandText =
    "SELECT * FROM Students WHERE StudentId = @Id";
cmd.Parameters.AddWithValue("@Id", 1);`,
`<h4>Calling a stored procedure</h4>`,
K`
using System.Data;
using Microsoft.Data.SqlClient;

using SqlConnection con =
    new SqlConnection(connectionString);
using SqlCommand cmd =
    new SqlCommand("GetAllStudents", con);
cmd.CommandType = CommandType.StoredProcedure;
con.Open();
using SqlDataReader reader = cmd.ExecuteReader();
while (reader.Read())
{
    Console.WriteLine(reader["Name"]);
}`,
`<p><code>cmd.CommandType = CommandType.StoredProcedure;</code> tells ADO.NET the text is a procedure name, not a SQL statement. <code>CommandType</code> needs <code>using System.Data;</code></p>`],
    syntax: [
      ['using Microsoft.Data.SqlClient;', 'ADO.NET for SQL Server.'],
      ['using System.Data;', 'For CommandType, SqlDbType, DataTable.'],
      ['using SqlConnection con = new SqlConnection(connectionString);', 'Connection (disposed automatically).'],
      ['con.Open();', 'Open before executing.'],
      ['using SqlCommand cmd = new SqlCommand(sql, con);', 'Command with SQL text or procedure name.'],
      ['cmd.CommandType = CommandType.StoredProcedure;', 'Mark it as a stored procedure.'],
      ['using SqlDataReader reader = cmd.ExecuteReader(); while (reader.Read()) { ... }', 'Read rows one by one.'],
      ['int rows = cmd.ExecuteNonQuery();', 'INSERT/UPDATE/DELETE.'],
      ['int count = (int)cmd.ExecuteScalar();', 'One value.'],
      ['cmd.Parameters.AddWithValue("@Id", 1);', 'Safe parameter.'],
      ['DataTable dt = new DataTable(); using SqlDataAdapter da = new SqlDataAdapter(cmd); da.Fill(dt);', 'Fill an in-memory table.'],
    ],
    write: [
      { q: 'Write the connection string for local server UniversityDB with Windows auth and trusted certificate, create a SqlConnection with <code>using</code>, and open it.', a: K`
string connectionString =
    "Server=.;Database=UniversityDB;Trusted_Connection=True;TrustServerCertificate=True;";
using SqlConnection con =
    new SqlConnection(connectionString);
con.Open();` },
      { q: 'Write code that runs "SELECT * FROM Students": connection, command, open, ExecuteReader, and a while loop reading id (col 0), name (col 1), age (col 2) and printing the name.', a: K`
string sql = "SELECT * FROM Students";
using SqlConnection con =
    new SqlConnection(connectionString);
using SqlCommand cmd =
    new SqlCommand(sql, con);
con.Open();
using SqlDataReader reader = cmd.ExecuteReader();

while (reader.Read())
{
    int id = reader.GetInt32(0);
    string name = reader.GetString(1);
    int age = reader.GetInt32(2);
    Console.WriteLine(name);
}` },
      { q: 'Write the complete code that calls the stored procedure <b>GetAllStudents</b> (with the 2 usings) and prints reader["Name"] for each row.', a: K`
using System.Data;
using Microsoft.Data.SqlClient;

using SqlConnection con =
    new SqlConnection(connectionString);
using SqlCommand cmd =
    new SqlCommand("GetAllStudents", con);
cmd.CommandType = CommandType.StoredProcedure;
con.Open();
using SqlDataReader reader = cmd.ExecuteReader();
while (reader.Read())
{
    Console.WriteLine(reader["Name"]);
}` },
      { q: 'Write: a parameterized query "SELECT * FROM Students WHERE StudentId = @Id" with AddWithValue 1; then the three execute calls (reader, rows with NonQuery, count with Scalar); then fill a DataTable using SqlDataAdapter.', a: K`
cmd.CommandText =
    "SELECT * FROM Students WHERE StudentId = @Id";
cmd.Parameters.AddWithValue("@Id", 1);

SqlDataReader reader = cmd.ExecuteReader();

int rows = cmd.ExecuteNonQuery();

int count = (int)cmd.ExecuteScalar();

DataTable dt = new DataTable();

using SqlDataAdapter da =
    new SqlDataAdapter(cmd);

da.Fill(dt);` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l7', t: 'Project 1: Students table + the 6 stored procedures', src: 'Chapter 5, pages 27-36',
    body: [`
<p>The full <b>Student Management System</b>: ASP.NET Core MVC + SQL Server (LocalDB, database <b>StudentDB</b>) + ADO.NET + stored procedures, full CRUD + search.</p>
<div class="flow"><span class="bx">User clicks Save</span><span class="ar">→</span><span class="bx">View sends data</span><span class="ar">→</span><span class="bx">Controller</span><span class="ar">→</span><span class="bx">StudentDAL (ADO.NET)</span><span class="ar">→</span><span class="bx hi">sp_InsertStudent</span><span class="ar">→</span><span class="bx">Students table</span></div>
<p>Create the DB in Visual Studio: View → SQL Server Object Explorer → (localdb)\\MSSQLLocalDB → Databases → Add New Database → <b>StudentDB</b> → right click → New Query.</p>`,
F('SQL: table')`
CREATE TABLE Students
(
    StudentID INT IDENTITY(1,1) PRIMARY KEY,
    StudentName NVARCHAR(100) NOT NULL,
    Age INT NOT NULL,
    Major NVARCHAR(100) NOT NULL,
    GPA DECIMAL(3,2) NOT NULL
);`,
`<div class="tbl"><table><thead><tr><th>Procedure</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>sp_InsertStudent</code></td><td>Insert a new student (no ID: IDENTITY creates it)</td></tr>
<tr><td><code>sp_UpdateStudent</code></td><td>Update student information</td></tr>
<tr><td><code>sp_DeleteStudent</code></td><td>Delete a student</td></tr>
<tr><td><code>sp_GetAllStudents</code></td><td>All students</td></tr>
<tr><td><code>sp_SearchStudents</code></td><td>Search by name (LIKE)</td></tr>
<tr><td><code>sp_GetStudentByID</code></td><td>One student (for Edit / Details / Delete)</td></tr>
</tbody></table></div>`,
F('SQL: stored procedures')`
CREATE PROCEDURE sp_InsertStudent
    @StudentName NVARCHAR(100),
    @Age INT, @Major NVARCHAR(100), @GPA DECIMAL(3,2)
AS
BEGIN
    INSERT INTO Students
    (
        StudentName, Age, Major, GPA
    )
    VALUES ( @StudentName, @Age, @Major, @GPA );
END;
GO

CREATE PROCEDURE sp_UpdateStudent
    @StudentID INT,
    @StudentName NVARCHAR(100),
    @Age INT,
    @Major NVARCHAR(100),
    @GPA DECIMAL(3,2)
AS
BEGIN
    UPDATE Students
    SET
        StudentName = @StudentName,
        Age = @Age,
        Major = @Major,
        GPA = @GPA
    WHERE StudentID = @StudentID;
END;
GO

CREATE PROCEDURE sp_DeleteStudent
    @StudentID INT
AS
BEGIN
    DELETE FROM Students
    WHERE StudentID = @StudentID;
END;
GO

CREATE PROCEDURE sp_GetAllStudents
AS
BEGIN
    SELECT
        StudentID,
        StudentName,
        Age,
        Major,
        GPA
    FROM Students
    ORDER BY StudentID;
END;
GO

CREATE PROCEDURE sp_SearchStudents
    @SearchName NVARCHAR(100)
AS
BEGIN
    SELECT *
    FROM Students
    WHERE StudentName LIKE '%' + @SearchName + '%'
    ORDER BY StudentID;
END;
GO

CREATE PROCEDURE sp_GetStudentByID
    @StudentID INT
AS
BEGIN
    SELECT *
    FROM Students
    WHERE StudentID = @StudentID;
END;
GO`,
`<div class="note"><code>LIKE '%' + @SearchName + '%'</code> = name <b>contains</b> the text. <code>%</code> means "any characters". Without <code>WHERE</code> in sp_UpdateStudent, all records would be updated.</div>
<h4>Testing them</h4>`,
K`
EXEC sp_InsertStudent
    'Ahmad',
    21,
    'Cyber Security',
    3.50;

EXEC sp_InsertStudent
    'Sara',
    22,
    'Software Engineering',
    3.80;

EXEC sp_GetAllStudents;

EXEC sp_SearchStudents 'Ahmad';

EXEC sp_UpdateStudent
    1,
    'Ahmad Ali',
    22,
    'Cyber Security',
    3.70;

EXEC sp_DeleteStudent 2;`],
    syntax: [
      ['StudentID INT IDENTITY(1,1) PRIMARY KEY,', 'Auto ID (so insert does not take an ID).'],
      ['GPA DECIMAL(3,2) NOT NULL', 'e.g. 3.50'],
      ['INSERT INTO Students (StudentName, Age, Major, GPA) VALUES (@StudentName, @Age, @Major, @GPA);', 'Column list + parameter values.'],
      ['WHERE StudentName LIKE \'%\' + @SearchName + \'%\'', 'Contains search.'],
      ['ORDER BY StudentID;', 'Sorted by id.'],
      ['GO', 'After each CREATE PROCEDURE.'],
      ['EXEC sp_InsertStudent \'Ahmad\', 21, \'Cyber Security\', 3.50;', 'Positional test call.'],
    ],
    write: [
      { q: 'Create the project <b>Students</b> table: StudentID (INT identity PK), StudentName NVARCHAR(100) not null, Age INT not null, Major NVARCHAR(100) not null, GPA DECIMAL(3,2) not null.', a: K`
CREATE TABLE Students
(
    StudentID INT IDENTITY(1,1) PRIMARY KEY,
    StudentName NVARCHAR(100) NOT NULL,
    Age INT NOT NULL,
    Major NVARCHAR(100) NOT NULL,
    GPA DECIMAL(3,2) NOT NULL
);` },
      { q: 'Write <b>sp_InsertStudent</b> (4 parameters, no ID) with GO.', a: K`
CREATE PROCEDURE sp_InsertStudent
    @StudentName NVARCHAR(100),
    @Age INT, @Major NVARCHAR(100), @GPA DECIMAL(3,2)
AS
BEGIN
    INSERT INTO Students
    (
        StudentName, Age, Major, GPA
    )
    VALUES ( @StudentName, @Age, @Major, @GPA );
END;
GO` },
      { q: 'Write <b>sp_UpdateStudent</b> (5 parameters) with GO.', a: K`
CREATE PROCEDURE sp_UpdateStudent
    @StudentID INT,
    @StudentName NVARCHAR(100),
    @Age INT,
    @Major NVARCHAR(100),
    @GPA DECIMAL(3,2)
AS
BEGIN
    UPDATE Students
    SET
        StudentName = @StudentName,
        Age = @Age,
        Major = @Major,
        GPA = @GPA
    WHERE StudentID = @StudentID;
END;
GO` },
      { q: 'Write <b>sp_DeleteStudent</b>, <b>sp_GetAllStudents</b> (5 columns, ordered by StudentID) and <b>sp_GetStudentByID</b>, each followed by GO.', a: K`
CREATE PROCEDURE sp_DeleteStudent
    @StudentID INT
AS
BEGIN
    DELETE FROM Students
    WHERE StudentID = @StudentID;
END;
GO

CREATE PROCEDURE sp_GetAllStudents
AS
BEGIN
    SELECT
        StudentID,
        StudentName,
        Age,
        Major,
        GPA
    FROM Students
    ORDER BY StudentID;
END;
GO

CREATE PROCEDURE sp_GetStudentByID
    @StudentID INT
AS
BEGIN
    SELECT *
    FROM Students
    WHERE StudentID = @StudentID;
END;
GO` },
      { q: 'Write <b>sp_SearchStudents</b> (@SearchName NVARCHAR(100)) that returns students whose name contains the text, ordered by StudentID. Then call it for "Ahmad" with a named parameter.', a: K`
CREATE PROCEDURE sp_SearchStudents
    @SearchName NVARCHAR(100)
AS
BEGIN
    SELECT *
    FROM Students
    WHERE StudentName LIKE '%' + @SearchName + '%'
    ORDER BY StudentID;
END;
GO

EXEC sp_SearchStudents @SearchName = 'Ahmad';` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l8', t: 'Project 2: appsettings.json, Student model, Program.cs', src: 'Chapter 5, pages 37-42 and 50-51',
    body: [`
<p>Project <b>StudentMvcApp</b> (ASP.NET Core Web App MVC). Install NuGet package <b>Microsoft.Data.SqlClient</b>. Files to add: Controllers/StudentController.cs, Models/Student.cs, <b>Data/StudentDAL.cs</b>, Views/Student/Index, Create, Edit, Details, Delete.</p>
<h4>Connection string</h4>`,
F('appsettings.json')`
{
  "ConnectionStrings": {
    "StudentConnection": "Server=(localdb)\\MSSQLLocalDB;Database=StudentDB;Trusted_Connection=True;TrustServerCertificate=True;"
  },

  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },

  "AllowedHosts": "*"
}`,
`<div class="trap">In JSON the backslash is doubled: <code>(localdb)\\\\MSSQLLocalDB</code>. The key name <b>StudentConnection</b> must match <code>GetConnectionString("StudentConnection")</code> in the DAL.</div>
<h4>Student model</h4><p>Each property maps to a column of the Students table.</p>`,
F('Models/Student.cs')`
using System.ComponentModel.DataAnnotations;

namespace StudentMvcApp.Models
{
    public class Student
    {
        public int StudentID { get; set; }

        [Required]
        public string StudentName { get; set; }

        [Range(18, 60)]
        public int Age { get; set; }

        [Required]
        public string Major { get; set; }

        [Range(0, 4)]
        public decimal GPA { get; set; }
    }
}`,
K`
Student s = new Student();

s.StudentName = "Ahmad";
s.Age = 21;
s.Major = "Cyber Security";
s.GPA = 3.50m;`,
`<p><code>3.50m</code>: the <b>m</b> suffix makes it a <code>decimal</code> literal.</p>
<h4>Program.cs: register StudentDAL (Dependency Injection)</h4>`,
F('Program.cs')`
using StudentMvcApp.Data;

var builder = WebApplication.CreateBuilder(args);

// Register MVC
builder.Services.AddControllersWithViews();

// Register StudentDAL
builder.Services.AddScoped<StudentDAL>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Student}/{action=Index}/{id?}");

app.Run();`,
`<div class="note"><code>builder.Services.AddScoped&lt;StudentDAL&gt;();</code> registers StudentDAL so ASP.NET Core creates it and <b>injects</b> it into StudentController. The default route starts at <b>Student</b>/Index.</div>`],
    syntax: [
      ['"ConnectionStrings": { "StudentConnection": "Server=(localdb)\\\\MSSQLLocalDB;Database=StudentDB;Trusted_Connection=True;TrustServerCertificate=True;" }', 'In appsettings.json.'],
      ['[Required] public string StudentName { get; set; }', 'Required property.'],
      ['[Range(0, 4)] public decimal GPA { get; set; }', 'decimal for DECIMAL(3,2).'],
      ['using StudentMvcApp.Data;', 'Top of Program.cs.'],
      ['builder.Services.AddScoped<StudentDAL>();', 'Register the DAL for DI.'],
      ['pattern: "{controller=Student}/{action=Index}/{id?}"', 'App starts at Student/Index.'],
    ],
    write: [
      { q: 'Write the full <b>appsettings.json</b> with the StudentConnection string (LocalDB, StudentDB), Logging and AllowedHosts.', a: F('appsettings.json')`
{
  "ConnectionStrings": {
    "StudentConnection": "Server=(localdb)\\MSSQLLocalDB;Database=StudentDB;Trusted_Connection=True;TrustServerCertificate=True;"
  },

  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },

  "AllowedHosts": "*"
}` },
      { q: 'Write the project <b>Student</b> model (namespace StudentMvcApp.Models): StudentID, StudentName [Required], Age [Range(18, 60)], Major [Required], GPA decimal [Range(0, 4)].', a: F('Models/Student.cs')`
using System.ComponentModel.DataAnnotations;

namespace StudentMvcApp.Models
{
    public class Student
    {
        public int StudentID { get; set; }

        [Required]
        public string StudentName { get; set; }

        [Range(18, 60)]
        public int Age { get; set; }

        [Required]
        public string Major { get; set; }

        [Range(0, 4)]
        public decimal GPA { get; set; }
    }
}` },
      { q: 'Write the project <b>Program.cs</b>: using StudentMvcApp.Data, register MVC and StudentDAL (scoped), the usual middleware, default route starting at Student/Index, Run.', a: F('Program.cs')`
using StudentMvcApp.Data;

var builder = WebApplication.CreateBuilder(args);

// Register MVC
builder.Services.AddControllersWithViews();

// Register StudentDAL
builder.Services.AddScoped<StudentDAL>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Student}/{action=Index}/{id?}");

app.Run();` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l9', t: 'Project 3: StudentDAL (the ADO.NET data access layer)', src: 'Chapter 5, pages 43-50',
    body: [`
<p><b>StudentDAL</b> (Data Access Layer) contains every database operation. The controller never writes SQL; it calls the DAL.</p>
<div class="tbl"><table><thead><tr><th>Class</th><th>Purpose</th></tr></thead><tbody>
<tr><td>SqlConnection</td><td>Connects to SQL Server</td></tr><tr><td>SqlCommand</td><td>Executes SQL or stored procedures</td></tr>
<tr><td>SqlDataReader</td><td>Reads returned records</td></tr><tr><td>SqlParameter</td><td>Sends parameters to procedures</td></tr>
<tr><td>CommandType</td><td>SQL text or stored procedure</td></tr>
</tbody></table></div>
<div class="note"><b>The pattern every method repeats:</b> <code>using (SqlConnection con = new SqlConnection(_connectionString))</code> → <code>using (SqlCommand cmd = new SqlCommand("sp_Name", con))</code> → <code>cmd.CommandType = CommandType.StoredProcedure;</code> → parameters → <code>con.Open();</code> → <code>ExecuteNonQuery()</code> (write) or <code>ExecuteReader()</code> (read).</div>`,
F('Data/StudentDAL.cs')`
using System.Data;
using Microsoft.Data.SqlClient;
using StudentMvcApp.Models;

namespace StudentMvcApp.Data
{
    public class StudentDAL
    {
        private readonly string _connectionString;

        public StudentDAL(IConfiguration configuration)
        {
            _connectionString =
                configuration.GetConnectionString("StudentConnection")!;
        }

        // 1. SELECT ALL STUDENTS
        public List<Student> GetAllStudents()
        {
            List<Student> students = new List<Student>();

            using (SqlConnection con =
                new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd =
                    new SqlCommand("sp_GetAllStudents", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    con.Open();

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            students.Add(MapStudent(reader));
                        }
                    }
                }
            }

            return students;
        }

        // 2. GET STUDENT BY ID
        public Student? GetStudentByID(int id)
        {
            using (SqlConnection con =
                new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd =
                    new SqlCommand("sp_GetStudentByID", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.Add("@StudentID",
                        SqlDbType.Int).Value = id;

                    con.Open();

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        if (reader.Read())
                        {
                            return MapStudent(reader);
                        }
                    }
                }
            }

            return null;
        }

        // 3. INSERT STUDENT
        public void InsertStudent(Student student)
        {
            using (SqlConnection con =
                new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd =
                    new SqlCommand("sp_InsertStudent", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.Add("@StudentName",
                        SqlDbType.NVarChar, 100).Value =
                        student.StudentName;

                    cmd.Parameters.Add("@Age",
                        SqlDbType.Int).Value = student.Age;

                    cmd.Parameters.Add("@Major",
                        SqlDbType.NVarChar, 100).Value =
                        student.Major;

                    SqlParameter gpa = cmd.Parameters.Add(
                        "@GPA", SqlDbType.Decimal);

                    gpa.Precision = 3;
                    gpa.Scale = 2;
                    gpa.Value = student.GPA;

                    con.Open();
                    cmd.ExecuteNonQuery();
                }
            }
        }

        // 4. UPDATE STUDENT
        public void UpdateStudent(Student student)
        {
            using (SqlConnection con =
                new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd =
                    new SqlCommand("sp_UpdateStudent", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.Add("@StudentID",
                        SqlDbType.Int).Value = student.StudentID;

                    cmd.Parameters.Add("@StudentName",
                        SqlDbType.NVarChar, 100).Value =
                        student.StudentName;

                    cmd.Parameters.Add("@Age",
                        SqlDbType.Int).Value = student.Age;

                    cmd.Parameters.Add("@Major",
                        SqlDbType.NVarChar, 100).Value =
                        student.Major;

                    SqlParameter gpa = cmd.Parameters.Add(
                        "@GPA", SqlDbType.Decimal);

                    gpa.Precision = 3;
                    gpa.Scale = 2;
                    gpa.Value = student.GPA;

                    con.Open();
                    cmd.ExecuteNonQuery();
                }
            }
        }

        // 5. DELETE STUDENT
        public void DeleteStudent(int id)
        {
            using (SqlConnection con =
                new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd =
                    new SqlCommand("sp_DeleteStudent", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.Add("@StudentID",
                        SqlDbType.Int).Value = id;

                    con.Open();
                    cmd.ExecuteNonQuery();
                }
            }
        }

        // 6. SEARCH STUDENTS
        public List<Student> SearchStudents(string name)
        {
            List<Student> students = new List<Student>();

            using (SqlConnection con =
                new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd =
                    new SqlCommand("sp_SearchStudents", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.Add("@SearchName",
                        SqlDbType.NVarChar, 100).Value = name;

                    con.Open();

                    using (SqlDataReader reader = cmd.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            students.Add(MapStudent(reader));
                        }
                    }
                }
            }

            return students;
        }

        // MAP DATABASE RECORD TO C# OBJECT
        private Student MapStudent(SqlDataReader reader)
        {
            return new Student
            {
                StudentID = Convert.ToInt32(
                    reader["StudentID"]),

                StudentName = reader["StudentName"].ToString()!,

                Age = Convert.ToInt32(reader["Age"]),

                Major = reader["Major"].ToString()!,

                GPA = Convert.ToDecimal(reader["GPA"])
            };
        }
    }
}`,
`<div class="tbl"><table><thead><tr><th>Command</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>IConfiguration configuration</code> in the constructor</td><td>DI gives access to appsettings.json; <code>GetConnectionString("StudentConnection")</code> reads the string</td></tr>
<tr><td><code>cmd.Parameters.Add("@Age", SqlDbType.Int).Value = student.Age;</code></td><td>Sends a typed value to the procedure</td></tr>
<tr><td><code>SqlDbType.NVarChar, 100</code></td><td>Type + size matches NVARCHAR(100)</td></tr>
<tr><td><code>gpa.Precision = 3; gpa.Scale = 2;</code></td><td>Matches DECIMAL(3,2)</td></tr>
<tr><td><code>ExecuteNonQuery()</code></td><td>INSERT / UPDATE / DELETE</td></tr>
<tr><td><code>ExecuteReader()</code> + <code>while (reader.Read())</code></td><td>Read many rows · <code>if (reader.Read())</code> for one row</td></tr>
<tr><td><code>MapStudent(reader)</code></td><td>Converts one database row into a Student object</td></tr>
<tr><td><code>using (...) { }</code></td><td>Automatically disposes (closes) the connection when done</td></tr>
</tbody></table></div>`],
    syntax: [
      ['private readonly string _connectionString;', 'Field holding the connection string.'],
      ['public StudentDAL(IConfiguration configuration) { _connectionString = configuration.GetConnectionString("StudentConnection")!; }', 'Read it from appsettings.json.'],
      ['using (SqlConnection con = new SqlConnection(_connectionString)) { ... }', 'Block form of using.'],
      ['using (SqlCommand cmd = new SqlCommand("sp_GetAllStudents", con)) { ... }', 'Command for a procedure.'],
      ['cmd.CommandType = CommandType.StoredProcedure;', 'Every method has this.'],
      ['cmd.Parameters.Add("@StudentID", SqlDbType.Int).Value = id;', 'Int parameter.'],
      ['cmd.Parameters.Add("@StudentName", SqlDbType.NVarChar, 100).Value = student.StudentName;', 'Text parameter with size.'],
      ['SqlParameter gpa = cmd.Parameters.Add("@GPA", SqlDbType.Decimal); gpa.Precision = 3; gpa.Scale = 2; gpa.Value = student.GPA;', 'Decimal parameter.'],
      ['con.Open(); cmd.ExecuteNonQuery();', 'Write operations.'],
      ['using (SqlDataReader reader = cmd.ExecuteReader()) { while (reader.Read()) { students.Add(MapStudent(reader)); } }', 'Read many.'],
      ['if (reader.Read()) { return MapStudent(reader); } ... return null;', 'Read one.'],
      ['StudentID = Convert.ToInt32(reader["StudentID"]),', 'Map a column (int).'],
      ['StudentName = reader["StudentName"].ToString()!,', 'Map a column (string).'],
      ['GPA = Convert.ToDecimal(reader["GPA"])', 'Map a column (decimal).'],
    ],
    write: [
      { q: 'Write the start of <b>StudentDAL</b>: the 3 usings, namespace StudentMvcApp.Data, the class with a private readonly _connectionString and the constructor that reads "StudentConnection" from IConfiguration. (Close the class and namespace.)', a: F('Data/StudentDAL.cs')`
using System.Data;
using Microsoft.Data.SqlClient;
using StudentMvcApp.Models;

namespace StudentMvcApp.Data
{
    public class StudentDAL
    {
        private readonly string _connectionString;

        public StudentDAL(IConfiguration configuration)
        {
            _connectionString =
                configuration.GetConnectionString("StudentConnection")!;
        }
    }
}` },
      { q: 'Write the DAL method <b>GetAllStudents()</b> that calls sp_GetAllStudents and returns a List&lt;Student&gt; using MapStudent.', a: K`
// 1. SELECT ALL STUDENTS
public List<Student> GetAllStudents()
{
    List<Student> students = new List<Student>();

    using (SqlConnection con =
        new SqlConnection(_connectionString))
    {
        using (SqlCommand cmd =
            new SqlCommand("sp_GetAllStudents", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;

            con.Open();

            using (SqlDataReader reader = cmd.ExecuteReader())
            {
                while (reader.Read())
                {
                    students.Add(MapStudent(reader));
                }
            }
        }
    }

    return students;
}` },
      { q: 'Write the DAL method <b>GetStudentByID(int id)</b> returning Student? (null if not found) using sp_GetStudentByID.', a: K`
// 2. GET STUDENT BY ID
public Student? GetStudentByID(int id)
{
    using (SqlConnection con =
        new SqlConnection(_connectionString))
    {
        using (SqlCommand cmd =
            new SqlCommand("sp_GetStudentByID", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.Add("@StudentID",
                SqlDbType.Int).Value = id;

            con.Open();

            using (SqlDataReader reader = cmd.ExecuteReader())
            {
                if (reader.Read())
                {
                    return MapStudent(reader);
                }
            }
        }
    }

    return null;
}` },
      { q: 'Write the DAL method <b>InsertStudent(Student student)</b> using sp_InsertStudent with typed parameters (NVarChar 100 for text, Decimal with Precision 3 and Scale 2 for GPA).', a: K`
// 3. INSERT STUDENT
public void InsertStudent(Student student)
{
    using (SqlConnection con =
        new SqlConnection(_connectionString))
    {
        using (SqlCommand cmd =
            new SqlCommand("sp_InsertStudent", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.Add("@StudentName",
                SqlDbType.NVarChar, 100).Value =
                student.StudentName;

            cmd.Parameters.Add("@Age",
                SqlDbType.Int).Value = student.Age;

            cmd.Parameters.Add("@Major",
                SqlDbType.NVarChar, 100).Value =
                student.Major;

            SqlParameter gpa = cmd.Parameters.Add(
                "@GPA", SqlDbType.Decimal);

            gpa.Precision = 3;
            gpa.Scale = 2;
            gpa.Value = student.GPA;

            con.Open();
            cmd.ExecuteNonQuery();
        }
    }
}` },
      { q: 'Write the DAL method <b>UpdateStudent(Student student)</b> using sp_UpdateStudent (5 parameters).', a: K`
// 4. UPDATE STUDENT
public void UpdateStudent(Student student)
{
    using (SqlConnection con =
        new SqlConnection(_connectionString))
    {
        using (SqlCommand cmd =
            new SqlCommand("sp_UpdateStudent", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.Add("@StudentID",
                SqlDbType.Int).Value = student.StudentID;

            cmd.Parameters.Add("@StudentName",
                SqlDbType.NVarChar, 100).Value =
                student.StudentName;

            cmd.Parameters.Add("@Age",
                SqlDbType.Int).Value = student.Age;

            cmd.Parameters.Add("@Major",
                SqlDbType.NVarChar, 100).Value =
                student.Major;

            SqlParameter gpa = cmd.Parameters.Add(
                "@GPA", SqlDbType.Decimal);

            gpa.Precision = 3;
            gpa.Scale = 2;
            gpa.Value = student.GPA;

            con.Open();
            cmd.ExecuteNonQuery();
        }
    }
}` },
      { q: 'Write the DAL method <b>DeleteStudent(int id)</b> using sp_DeleteStudent.', a: K`
// 5. DELETE STUDENT
public void DeleteStudent(int id)
{
    using (SqlConnection con =
        new SqlConnection(_connectionString))
    {
        using (SqlCommand cmd =
            new SqlCommand("sp_DeleteStudent", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.Add("@StudentID",
                SqlDbType.Int).Value = id;

            con.Open();
            cmd.ExecuteNonQuery();
        }
    }
}` },
      { q: 'Write the DAL method <b>SearchStudents(string name)</b> using sp_SearchStudents with @SearchName (NVarChar 100).', a: K`
// 6. SEARCH STUDENTS
public List<Student> SearchStudents(string name)
{
    List<Student> students = new List<Student>();

    using (SqlConnection con =
        new SqlConnection(_connectionString))
    {
        using (SqlCommand cmd =
            new SqlCommand("sp_SearchStudents", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;

            cmd.Parameters.Add("@SearchName",
                SqlDbType.NVarChar, 100).Value = name;

            con.Open();

            using (SqlDataReader reader = cmd.ExecuteReader())
            {
                while (reader.Read())
                {
                    students.Add(MapStudent(reader));
                }
            }
        }
    }

    return students;
}` },
      { q: 'Write the private helper <b>MapStudent(SqlDataReader reader)</b> that converts a row into a Student (Convert.ToInt32, ToString()!, Convert.ToDecimal).', a: K`
// MAP DATABASE RECORD TO C# OBJECT
private Student MapStudent(SqlDataReader reader)
{
    return new Student
    {
        StudentID = Convert.ToInt32(
            reader["StudentID"]),

        StudentName = reader["StudentName"].ToString()!,

        Age = Convert.ToInt32(reader["Age"]),

        Major = reader["Major"].ToString()!,

        GPA = Convert.ToDecimal(reader["GPA"])
    };
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l10', t: 'Project 4: StudentController (CRUD + search)', src: 'Chapter 5, pages 51-55',
    body: [`
<p>The controller receives the browser requests and calls StudentDAL. It gets the DAL through <b>Constructor Dependency Injection</b>: ASP.NET Core creates StudentDAL (registered with AddScoped) and passes it in.</p>`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using StudentMvcApp.Data;
using StudentMvcApp.Models;

namespace StudentMvcApp.Controllers
{
    public class StudentController : Controller
    {
        private readonly StudentDAL _dal;

        public StudentController(StudentDAL dal)
        {
            _dal = dal;
        }

        // DISPLAY ALL STUDENTS + SEARCH
        public IActionResult Index(string searchName)
        {
            List<Student> students;

            if (!string.IsNullOrWhiteSpace(searchName))
            {
                students = _dal.SearchStudents(searchName);
            }
            else
            {
                students = _dal.GetAllStudents();
            }

            ViewBag.SearchName = searchName;

            return View(students);
        }

        // DISPLAY CREATE FORM
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        // INSERT STUDENT
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(Student student)
        {
            if (ModelState.IsValid)
            {
                _dal.InsertStudent(student);

                return RedirectToAction("Index");
            }

            return View(student);
        }

        // DISPLAY EDIT FORM
        [HttpGet]
        public IActionResult Edit(int id)
        {
            Student? student = _dal.GetStudentByID(id);

            if (student == null)
                return NotFound();

            return View(student);
        }

        // UPDATE STUDENT
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Edit(Student student)
        {
            if (ModelState.IsValid)
            {
                _dal.UpdateStudent(student);

                return RedirectToAction("Index");
            }

            return View(student);
        }

        // DISPLAY STUDENT DETAILS
        public IActionResult Details(int id)
        {
            Student? student = _dal.GetStudentByID(id);

            if (student == null)
                return NotFound();

            return View(student);
        }

        // DISPLAY DELETE CONFIRMATION
        [HttpGet]
        public IActionResult Delete(int id)
        {
            Student? student = _dal.GetStudentByID(id);

            if (student == null)
                return NotFound();

            return View(student);
        }

        // DELETE STUDENT
        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public IActionResult DeleteConfirmed(int id)
        {
            _dal.DeleteStudent(id);

            return RedirectToAction("Index");
        }
    }
}`,
`<div class="tbl"><table><thead><tr><th>Action</th><th>HTTP</th><th>Purpose</th></tr></thead><tbody>
<tr><td>Index</td><td>GET</td><td>Display all students and search</td></tr>
<tr><td>Create</td><td>GET</td><td>Display the insert form</td></tr>
<tr><td>Create</td><td>POST</td><td>Insert the student</td></tr>
<tr><td>Edit</td><td>GET</td><td>Load the student and show the form</td></tr>
<tr><td>Edit</td><td>POST</td><td>Update the student</td></tr>
<tr><td>Details</td><td>GET</td><td>Show one student</td></tr>
<tr><td>Delete</td><td>GET</td><td>Show the delete confirmation</td></tr>
<tr><td>DeleteConfirmed</td><td>POST</td><td>Delete the student</td></tr>
</tbody></table></div>
<div class="note"><b>Why <code>[HttpPost, ActionName("Delete")]</code>?</b> GET Delete(int id) and POST Delete(int id) would have the <b>same C# signature</b>, which is not allowed. So the POST method is named <code>DeleteConfirmed</code>, and <code>ActionName("Delete")</code> makes it still answer the URL /Student/Delete.<br><code>[ValidateAntiForgeryToken]</code> checks the anti-forgery token that the form tag helper adds (protects against CSRF).<br><code>RedirectToAction("Index")</code> sends the browser back to the list after a successful write.</div>`],
    syntax: [
      ['private readonly StudentDAL _dal;', 'Field for the injected DAL.'],
      ['public StudentController(StudentDAL dal) { _dal = dal; }', 'Constructor Dependency Injection.'],
      ['public IActionResult Index(string searchName)', 'searchName comes from the search box (?searchName=...).'],
      ['if (!string.IsNullOrWhiteSpace(searchName)) { ... } else { ... }', 'Search or list all.'],
      ['ViewBag.SearchName = searchName;', 'Keep the text in the search box.'],
      ['[ValidateAntiForgeryToken]', 'On every POST action.'],
      ['return RedirectToAction("Index");', 'After insert/update/delete.'],
      ['if (student == null) return NotFound();', '404 when the id does not exist.'],
      ['[HttpPost, ActionName("Delete")] public IActionResult DeleteConfirmed(int id)', 'POST delete with a different C# name.'],
    ],
    write: [
      { q: 'Write the top of <b>StudentController</b>: 3 usings, namespace, class, the _dal field and the constructor (DI). Then the <b>Index(string searchName)</b> action that searches or gets all, sets ViewBag.SearchName, returns the list.', a: K`
using Microsoft.AspNetCore.Mvc;
using StudentMvcApp.Data;
using StudentMvcApp.Models;

namespace StudentMvcApp.Controllers
{
    public class StudentController : Controller
    {
        private readonly StudentDAL _dal;

        public StudentController(StudentDAL dal)
        {
            _dal = dal;
        }

        // DISPLAY ALL STUDENTS + SEARCH
        public IActionResult Index(string searchName)
        {
            List<Student> students;

            if (!string.IsNullOrWhiteSpace(searchName))
            {
                students = _dal.SearchStudents(searchName);
            }
            else
            {
                students = _dal.GetAllStudents();
            }

            ViewBag.SearchName = searchName;

            return View(students);
        }
    }
}` },
      { q: 'Write the two <b>Create</b> actions: GET shows the form; POST (with anti-forgery) inserts when valid and redirects to Index, else returns the View.', a: K`
// DISPLAY CREATE FORM
[HttpGet]
public IActionResult Create()
{
    return View();
}

// INSERT STUDENT
[HttpPost]
[ValidateAntiForgeryToken]
public IActionResult Create(Student student)
{
    if (ModelState.IsValid)
    {
        _dal.InsertStudent(student);

        return RedirectToAction("Index");
    }

    return View(student);
}` },
      { q: 'Write the two <b>Edit</b> actions: GET Edit(int id) loads the student (NotFound if null); POST Edit(Student student) updates when valid and redirects.', a: K`
// DISPLAY EDIT FORM
[HttpGet]
public IActionResult Edit(int id)
{
    Student? student = _dal.GetStudentByID(id);

    if (student == null)
        return NotFound();

    return View(student);
}

// UPDATE STUDENT
[HttpPost]
[ValidateAntiForgeryToken]
public IActionResult Edit(Student student)
{
    if (ModelState.IsValid)
    {
        _dal.UpdateStudent(student);

        return RedirectToAction("Index");
    }

    return View(student);
}` },
      { q: 'Write <b>Details(int id)</b>, GET <b>Delete(int id)</b>, and the POST <b>DeleteConfirmed(int id)</b> (with ActionName("Delete") and anti-forgery).', a: K`
// DISPLAY STUDENT DETAILS
public IActionResult Details(int id)
{
    Student? student = _dal.GetStudentByID(id);

    if (student == null)
        return NotFound();

    return View(student);
}

// DISPLAY DELETE CONFIRMATION
[HttpGet]
public IActionResult Delete(int id)
{
    Student? student = _dal.GetStudentByID(id);

    if (student == null)
        return NotFound();

    return View(student);
}

// DELETE STUDENT
[HttpPost, ActionName("Delete")]
[ValidateAntiForgeryToken]
public IActionResult DeleteConfirmed(int id)
{
    _dal.DeleteStudent(id);

    return RedirectToAction("Index");
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c5l11', t: 'Project 5: the 5 Views (Index, Create, Edit, Details, Delete)', src: 'Chapter 5, pages 55-68',
    body: [`
<h4>Index.cshtml: list + search + action links</h4>`,
F('Views/Student/Index.cshtml')`
@model List<StudentMvcApp.Models.Student>

@{
    ViewData["Title"] = "Students";
}

<h2>Student Management System</h2>

<p>
    <a asp-action="Create" class="btn btn-primary">
        Add New Student
    </a>
</p>

<form asp-action="Index" method="get">

    <input type="text"
           name="searchName"
           value="@ViewBag.SearchName"
           placeholder="Search student name"
           class="form-control"
           style="width:250px; display:inline-block" />

    <button type="submit" class="btn btn-success">
        Search
    </button>

    <a asp-action="Index" class="btn btn-secondary">
        Show All
    </a>

</form>

<br />

<table class="table table-bordered table-striped">

    <thead>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Major</th>
            <th>GPA</th>
            <th>Actions</th>
        </tr>
    </thead>

    <tbody>

        @foreach (var item in Model)
        {
            <tr>
                <td>@item.StudentID</td>
                <td>@item.StudentName</td>
                <td>@item.Age</td>
                <td>@item.Major</td>
                <td>@item.GPA</td>

                <td>
                    <a asp-action="Edit"
                       asp-route-id="@item.StudentID"
                       class="btn btn-warning">
                        Edit
                    </a>

                    <a asp-action="Details"
                       asp-route-id="@item.StudentID"
                       class="btn btn-info">
                        Details
                    </a>

                    <a asp-action="Delete"
                       asp-route-id="@item.StudentID"
                       class="btn btn-danger">
                        Delete
                    </a>
                </td>
            </tr>
        }

    </tbody>

</table>`,
`<p>The search input's <code>name="searchName"</code> matches the parameter <code>Index(string searchName)</code>. <code>asp-route-id="@item.StudentID"</code> builds /Student/Edit/1 etc.</p>
<h4>Create.cshtml</h4>`,
F('Views/Student/Create.cshtml')`
@model StudentMvcApp.Models.Student
<h2>Add New Student</h2>
<form asp-action="Create" method="post">

    <div class="form-group">
        <label>Student Name</label>
        <input asp-for="StudentName"
               class="form-control" />
        <span asp-validation-for="StudentName"
              class="text-danger"></span>
    </div>
    <br />

    <div class="form-group">
        <label>Age</label>

        <input asp-for="Age"
               class="form-control" />

        <span asp-validation-for="Age"
              class="text-danger"></span>
    </div>

    <br />

    <div class="form-group">
        <label>Major</label>

        <input asp-for="Major"
               class="form-control" />

        <span asp-validation-for="Major"
              class="text-danger"></span>
    </div>

    <br />

    <div class="form-group">
        <label>GPA</label>

        <input asp-for="GPA"
               class="form-control" />

        <span asp-validation-for="GPA"
              class="text-danger"></span>
    </div>

    <br />

    <button type="submit" class="btn btn-primary">
        Save
    </button>

    <a asp-action="Index" class="btn btn-secondary">
        Back
    </a>

</form>
@section Scripts {
    <partial name="_ValidationScriptsPartial" />
}`,
`<h4>Edit.cshtml</h4><p>The <b>hidden StudentID</b> is essential: without it, the POST Edit would not know which student to update.</p>`,
F('Views/Student/Edit.cshtml')`
@model StudentMvcApp.Models.Student

<h2>Edit Student</h2>

<form asp-action="Edit" method="post">

    <input type="hidden"
           asp-for="StudentID" />

    <div class="form-group">
        <label>Student Name</label>

        <input asp-for="StudentName"
               class="form-control" />
    </div>

    <br />

    <div class="form-group">
        <label>Age</label>

        <input asp-for="Age"
               class="form-control" />
    </div>

    <br />

    <div class="form-group">
        <label>Major</label>

        <input asp-for="Major"
               class="form-control" />
    </div>

    <br />

    <div class="form-group">
        <label>GPA</label>

        <input asp-for="GPA"
               class="form-control" />
    </div>

    <br />

    <button type="submit" class="btn btn-success">
        Update
    </button>

    <a asp-action="Index" class="btn btn-secondary">
        Back
    </a>

</form>`,
`<h4>Details.cshtml</h4>`,
F('Views/Student/Details.cshtml')`
@model StudentMvcApp.Models.Student

<h2>Student Details</h2>

<table class="table table-bordered">

    <tr>
        <th>Student ID</th>
        <td>@Model.StudentID</td>
    </tr>

    <tr>
        <th>Name</th>
        <td>@Model.StudentName</td>
    </tr>

    <tr>
        <th>Age</th>
        <td>@Model.Age</td>
    </tr>

    <tr>
        <th>Major</th>
        <td>@Model.Major</td>
    </tr>

    <tr>
        <th>GPA</th>
        <td>@Model.GPA</td>
    </tr>

</table>

<a asp-action="Index" class="btn btn-primary">
    Back
</a>`,
`<h4>Delete.cshtml</h4><p>The form posts to <code>asp-action="Delete"</code>, which reaches <code>DeleteConfirmed</code> because of <code>ActionName("Delete")</code>. The hidden input <code>name="id"</code> fills the <code>int id</code> parameter.</p>`,
F('Views/Student/Delete.cshtml')`
@model StudentMvcApp.Models.Student

<h2>Delete Student</h2>

<h4>Are you sure you want to delete this student?</h4>

<table class="table table-bordered">

    <tr>
        <th>ID</th>
        <td>@Model.StudentID</td>
    </tr>

    <tr>
        <th>Name</th>
        <td>@Model.StudentName</td>
    </tr>

    <tr>
        <th>Major</th>
        <td>@Model.Major</td>
    </tr>
</table>
<form asp-action="Delete" method="post">
    <input type="hidden"
           name="id"
           value="@Model.StudentID" />
    <button type="submit" class="btn btn-danger">
        Confirm Delete
    </button>
    <a asp-action="Index" class="btn btn-secondary">
        Cancel
    </a>
</form>`,
`<div class="flow"><span class="bx">Click Edit<small>/Student/Edit/1</small></span><span class="ar">→</span><span class="bx">GET Edit(1)<small>EXEC sp_GetStudentByID 1</small></span><span class="ar">→</span><span class="bx">Edit.cshtml filled</span><span class="ar">→</span><span class="bx">Click Update</span><span class="ar">→</span><span class="bx hi">POST Edit(student)<small>EXEC sp_UpdateStudent</small></span><span class="ar">→</span><span class="bx">RedirectToAction("Index")</span></div>`],
    syntax: [
      ['<a asp-action="Create" class="btn btn-primary">Add New Student</a>', 'Link to Create (same controller).'],
      ['<form asp-action="Index" method="get"> <input type="text" name="searchName" value="@ViewBag.SearchName" ... />', 'Search box.'],
      ['<a asp-action="Edit" asp-route-id="@item.StudentID" class="btn btn-warning">Edit</a>', 'Row action link with id.'],
      ['<input asp-for="StudentName" class="form-control" />', 'Bound input.'],
      ['<span asp-validation-for="StudentName" class="text-danger"></span>', 'Error message.'],
      ['<input type="hidden" asp-for="StudentID" />', 'Edit: keep the id.'],
      ['<input type="hidden" name="id" value="@Model.StudentID" />', 'Delete: send the id.'],
      ['<form asp-action="Delete" method="post">', 'Goes to DeleteConfirmed.'],
    ],
    write: [
      { q: 'Write <b>Index.cshtml</b>: model list, title "Students", h2, "Add New Student" link, GET search form (searchName input keeping @ViewBag.SearchName, Search button, Show All link), and the striped table with ID/Name/Age/Major/GPA/Actions and Edit/Details/Delete buttons per row.', a: F('Views/Student/Index.cshtml')`
@model List<StudentMvcApp.Models.Student>

@{
    ViewData["Title"] = "Students";
}

<h2>Student Management System</h2>

<p>
    <a asp-action="Create" class="btn btn-primary">
        Add New Student
    </a>
</p>

<form asp-action="Index" method="get">

    <input type="text"
           name="searchName"
           value="@ViewBag.SearchName"
           placeholder="Search student name"
           class="form-control"
           style="width:250px; display:inline-block" />

    <button type="submit" class="btn btn-success">
        Search
    </button>

    <a asp-action="Index" class="btn btn-secondary">
        Show All
    </a>

</form>

<br />

<table class="table table-bordered table-striped">

    <thead>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Major</th>
            <th>GPA</th>
            <th>Actions</th>
        </tr>
    </thead>

    <tbody>

        @foreach (var item in Model)
        {
            <tr>
                <td>@item.StudentID</td>
                <td>@item.StudentName</td>
                <td>@item.Age</td>
                <td>@item.Major</td>
                <td>@item.GPA</td>

                <td>
                    <a asp-action="Edit"
                       asp-route-id="@item.StudentID"
                       class="btn btn-warning">
                        Edit
                    </a>

                    <a asp-action="Details"
                       asp-route-id="@item.StudentID"
                       class="btn btn-info">
                        Details
                    </a>

                    <a asp-action="Delete"
                       asp-route-id="@item.StudentID"
                       class="btn btn-danger">
                        Delete
                    </a>
                </td>
            </tr>
        }

    </tbody>

</table>` },
      { q: 'Write <b>Create.cshtml</b>: h2 "Add New Student", POST form to Create with 4 form-groups (StudentName, Age, Major, GPA) each with label, input asp-for + form-control, validation span; Save button, Back link, Scripts section.', a: F('Views/Student/Create.cshtml')`
@model StudentMvcApp.Models.Student
<h2>Add New Student</h2>
<form asp-action="Create" method="post">

    <div class="form-group">
        <label>Student Name</label>
        <input asp-for="StudentName"
               class="form-control" />
        <span asp-validation-for="StudentName"
              class="text-danger"></span>
    </div>
    <br />

    <div class="form-group">
        <label>Age</label>

        <input asp-for="Age"
               class="form-control" />

        <span asp-validation-for="Age"
              class="text-danger"></span>
    </div>

    <br />

    <div class="form-group">
        <label>Major</label>

        <input asp-for="Major"
               class="form-control" />

        <span asp-validation-for="Major"
              class="text-danger"></span>
    </div>

    <br />

    <div class="form-group">
        <label>GPA</label>

        <input asp-for="GPA"
               class="form-control" />

        <span asp-validation-for="GPA"
              class="text-danger"></span>
    </div>

    <br />

    <button type="submit" class="btn btn-primary">
        Save
    </button>

    <a asp-action="Index" class="btn btn-secondary">
        Back
    </a>

</form>
@section Scripts {
    <partial name="_ValidationScriptsPartial" />
}` },
      { q: 'Write <b>Edit.cshtml</b>: h2 "Edit Student", POST form to Edit with the hidden StudentID, 4 form-groups (no validation spans), Update button (btn-success) and Back link.', a: F('Views/Student/Edit.cshtml')`
@model StudentMvcApp.Models.Student

<h2>Edit Student</h2>

<form asp-action="Edit" method="post">

    <input type="hidden"
           asp-for="StudentID" />

    <div class="form-group">
        <label>Student Name</label>

        <input asp-for="StudentName"
               class="form-control" />
    </div>

    <br />

    <div class="form-group">
        <label>Age</label>

        <input asp-for="Age"
               class="form-control" />
    </div>

    <br />

    <div class="form-group">
        <label>Major</label>

        <input asp-for="Major"
               class="form-control" />
    </div>

    <br />

    <div class="form-group">
        <label>GPA</label>

        <input asp-for="GPA"
               class="form-control" />
    </div>

    <br />

    <button type="submit" class="btn btn-success">
        Update
    </button>

    <a asp-action="Index" class="btn btn-secondary">
        Back
    </a>

</form>` },
      { q: 'Write <b>Details.cshtml</b>: h2 "Student Details", bordered table with rows Student ID, Name, Age, Major, GPA (th + td), and a Back link.', a: F('Views/Student/Details.cshtml')`
@model StudentMvcApp.Models.Student

<h2>Student Details</h2>

<table class="table table-bordered">

    <tr>
        <th>Student ID</th>
        <td>@Model.StudentID</td>
    </tr>

    <tr>
        <th>Name</th>
        <td>@Model.StudentName</td>
    </tr>

    <tr>
        <th>Age</th>
        <td>@Model.Age</td>
    </tr>

    <tr>
        <th>Major</th>
        <td>@Model.Major</td>
    </tr>

    <tr>
        <th>GPA</th>
        <td>@Model.GPA</td>
    </tr>

</table>

<a asp-action="Index" class="btn btn-primary">
    Back
</a>` },
      { q: 'Write <b>Delete.cshtml</b>: h2 "Delete Student", h4 confirmation question, table with ID/Name/Major, then a POST form to Delete with hidden input name "id", Confirm Delete button and Cancel link.', a: F('Views/Student/Delete.cshtml')`
@model StudentMvcApp.Models.Student

<h2>Delete Student</h2>

<h4>Are you sure you want to delete this student?</h4>

<table class="table table-bordered">

    <tr>
        <th>ID</th>
        <td>@Model.StudentID</td>
    </tr>

    <tr>
        <th>Name</th>
        <td>@Model.StudentName</td>
    </tr>

    <tr>
        <th>Major</th>
        <td>@Model.Major</td>
    </tr>
</table>
<form asp-action="Delete" method="post">
    <input type="hidden"
           name="id"
           value="@Model.StudentID" />
    <button type="submit" class="btn btn-danger">
        Confirm Delete
    </button>
    <a asp-action="Index" class="btn btn-secondary">
        Cancel
    </a>
</form>` },
    ]
  }
  ]
});
