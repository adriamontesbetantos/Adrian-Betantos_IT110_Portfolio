
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_EMPLOYEES 100
#define NAME_LEN      50
#define POSITION_LEN  30
#define FILE_NAME     "employees.txt"
#define LINE "+--------+---------------------------+----------------------+--------------+\n"

struct Employee {
    int id;
    char name[NAME_LEN];
    char position[POSITION_LEN];
    float salary;
};

struct Employee employees[MAX_EMPLOYEES];
int count = 0;

void readLine(const char *prompt, char *buffer, int size)
{
    size_t len;
    int c;

    printf("%s", prompt);
    if (fgets(buffer, size, stdin) == NULL) {
        printf("\nInput closed. Goodbye!\n");
        exit(0);
    }

    len = strlen(buffer);
    if (len > 0 && buffer[len - 1] == '\n') {
        buffer[len - 1] = '\0';
    } else {
        while ((c = getchar()) != '\n' && c != EOF) { }
    }
}

void readText(const char *prompt, char *buffer, int size)
{
    while (1) {
        readLine(prompt, buffer, size);
        if (strspn(buffer, " \t") < strlen(buffer) && strchr(buffer, '|') == NULL)
            return;
        printf("  Invalid text. It cannot be empty or contain '|'.\n");
    }
}

int readInt(const char *prompt)
{
    char buffer[32];
    char *end;
    long value;

    while (1) {
        readLine(prompt, buffer, sizeof(buffer));
        value = strtol(buffer, &end, 10);
        if (end != buffer && *end == '\0' && value > 0 && value <= 999999)
            return (int)value;
        printf("  Please enter a number from 1 to 999999.\n");
    }
}

float readSalary(const char *prompt)
{
    char buffer[32];
    char *end;
    float value;

    while (1) {
        readLine(prompt, buffer, sizeof(buffer));
        value = strtof(buffer, &end);
        if (end != buffer && *end == '\0' && value >= 0 && value <= 10000000)
            return value;
        printf("  Please enter an amount from 0 to 10000000 (no commas).\n");
    }
}

void loadEmployees(void)
{
    char line[200];
    struct Employee e;
    FILE *file = fopen(FILE_NAME, "r");

    if (file == NULL)
        return;

    while (count < MAX_EMPLOYEES && fgets(line, sizeof(line), file) != NULL) {
        if (sscanf(line, "%d|%49[^|]|%29[^|]|%f",
                   &e.id, e.name, e.position, &e.salary) == 4)
            employees[count++] = e;
    }
    fclose(file);
}

void saveEmployees(void)
{
    int i;
    FILE *file = fopen(FILE_NAME, "w");

    if (file == NULL) {
        printf("  ERROR: Could not save to %s\n", FILE_NAME);
        return;
    }

    for (i = 0; i < count; i++) {
        fprintf(file, "%d|%s|%s|%.2f\n", employees[i].id, employees[i].name,
                employees[i].position, employees[i].salary);
    }

    if (fclose(file) != 0)
        printf("  ERROR: Could not save to %s\n", FILE_NAME);
}

int findById(int id)
{
    int i;
    for (i = 0; i < count; i++) {
        if (employees[i].id == id)
            return i;
    }
    return -1;
}

void printHeader(void)
{
    printf(LINE);
    printf("| %-6s | %-25s | %-20s | %12s |\n", "ID", "Name", "Position", "Salary");
    printf(LINE);
}

void printRow(const struct Employee *e)
{
    printf("| %-6d | %-25.25s | %-20.20s | %12.2f |\n",
           e->id, e->name, e->position, e->salary);
}

int askForEmployee(void)
{
    int index = findById(readInt("Enter Employee ID: "));
    if (index == -1)
        printf("  Employee not found.\n");
    return index;
}

void addEmployee(void)
{
    struct Employee e;

    if (count >= MAX_EMPLOYEES) {
        printf("  Employee list is full.\n");
        return;
    }

    e.id = readInt("Enter ID: ");
    if (findById(e.id) != -1) {
        printf("  That ID already exists.\n");
        return;
    }
    readText("Enter Full Name: ", e.name, NAME_LEN);
    readText("Enter Position: ", e.position, POSITION_LEN);
    e.salary = readSalary("Enter Salary: ");

    employees[count++] = e;
    saveEmployees();
    printf("  Employee added.\n");
}

void viewEmployees(void)
{
    int i;

    if (count == 0) {
        printf("  No records found.\n");
        return;
    }

    printHeader();
    for (i = 0; i < count; i++)
        printRow(&employees[i]);
    printf(LINE);
    printf("  Total employees: %d\n", count);
}

void searchEmployee(void)
{
    int index = askForEmployee();

    if (index != -1) {
        printHeader();
        printRow(&employees[index]);
        printf(LINE);
    }
}

void updateEmployee(void)
{
    int index = askForEmployee();

    if (index == -1)
        return;

    readText("Enter New Name: ", employees[index].name, NAME_LEN);
    readText("Enter New Position: ", employees[index].position, POSITION_LEN);
    employees[index].salary = readSalary("Enter New Salary: ");

    saveEmployees();
    printf("  Employee updated.\n");
}

void deleteEmployee(void)
{
    int i;
    int index = askForEmployee();

    if (index == -1)
        return;

    for (i = index; i < count - 1; i++)
        employees[i] = employees[i + 1];
    count--;

    saveEmployees();
    printf("  Employee deleted.\n");
}

int main(void)
{
    int choice;

    loadEmployees();

    do {
        printf("\n+====================================+\n");
        printf("|     EMPLOYEE MANAGEMENT SYSTEM     |\n");
        printf("+====================================+\n");
        printf("|  1. Add Employee                   |\n");
        printf("|  2. View All Employees             |\n");
        printf("|  3. Search Employee by ID          |\n");
        printf("|  4. Update Employee Record         |\n");
        printf("|  5. Delete Employee Record         |\n");
        printf("|  6. Exit                           |\n");
        printf("+====================================+\n");

        choice = readInt("Enter your choice: ");
        printf("\n");

        switch (choice) {
            case 1: addEmployee();    break;
            case 2: viewEmployees();  break;
            case 3: searchEmployee(); break;
            case 4: updateEmployee(); break;
            case 5: deleteEmployee(); break;
            case 6: printf("  Goodbye!\n"); break;
            default: printf("  Invalid choice. Pick 1-6.\n");
        }
    } while (choice != 6);

    return 0;
}
