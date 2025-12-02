// Internal DVM Lawyers Client Database
// PROFESSIONAL AUTHORIZATION: Complete client file access for dorian@dvmlawyers.com

export interface ClientFile {
  id: string;
  clientName: string;
  fileName: string;
  fileType: string;
  content: string;
  summary: string;
  caseType: string;
  caseStatus: string;
  keyPoints: string[];
  legalTerms: string[];
  dates: string[];
  financialInfo: string[];
  lastModified: string;
  createdBy: string;
}

export interface Client {
  name: string;
  id: string;
  email: string;
  phone: string;
  caseType: string;
  status: string;
  files: ClientFile[];
}

// INTERNAL CLIENT DATABASE - DVM LAWYERS
export const DVM_CLIENT_DATABASE: Client[] = [
  {
    name: "Jolee Auburne",
    id: "client_001",
    email: "jolee.auburne@email.com",
    phone: "(505) 555-0123",
    caseType: "Employment Discrimination",
    status: "Active Investigation",
    files: [
      {
        id: "file_001",
        clientName: "Jolee Auburne",
        fileName: "Jolee_Auburne_Intake_Form_2025.pdf",
        fileType: "application/pdf",
        content: `CLIENT INTAKE FORM - DVM LAWYERS
        
Date: November 7, 2025
Attorney: Dorian Acosta
Client: Jolee Auburne
Email: jolee.auburne@email.com
Phone: (505) 555-0123
Address: 1234 Main Street, Albuquerque, NM 87101

EMPLOYMENT DISCRIMINATION CASE

Employer: TechCorp Solutions Inc.
Position: Senior Software Developer
Employment Start Date: January 15, 2023
Termination Date: October 15, 2025
Reason Given: "Performance Issues"

ALLEGED DISCRIMINATION:
- Gender discrimination in promotion decisions
- Unequal pay compared to male colleagues
- Hostile work environment
- Retaliation after filing HR complaint

INCIDENT TIMELINE:
- March 2024: Denied promotion despite excellent performance reviews
- June 2024: Discovered 20% pay gap with male colleague in same role
- August 2024: Filed HR complaint about pay disparity
- September 2024: Began receiving negative performance feedback
- October 2024: Terminated for "performance issues"

WITNESSES:
- Maria Santos (HR Representative)
- David Kim (Former Manager)
- Jennifer Lee (Colleague)

DOCUMENTATION PROVIDED:
- Performance reviews (2023-2024)
- Email communications with HR
- Pay stubs and salary information
- Termination letter

LEGAL CLAIMS:
- Title VII Gender Discrimination
- New Mexico Human Rights Act Violation
- Retaliation
- Wrongful Termination

DAMAGES SOUGHT:
- Lost wages: $75,000 annually
- Emotional distress
- Attorney fees
- Reinstatement or front pay

NEXT STEPS:
1. File EEOC complaint within 300 days
2. Gather additional evidence
3. Interview witnesses
4. Demand letter to employer
5. Prepare for litigation if necessary

Attorney Notes: Strong case with clear timeline of discrimination and retaliation. Client has excellent documentation. Recommend immediate EEOC filing.`,
        summary: "Initial client intake for Jolee Auburne employment discrimination case. Client alleges gender discrimination, unequal pay, and retaliation leading to wrongful termination from TechCorp Solutions.",
        caseType: "Employment Discrimination",
        caseStatus: "Active Investigation",
        keyPoints: [
          "Gender discrimination in promotion decisions",
          "20% pay gap with male colleagues in same role",
          "Retaliation after filing HR complaint",
          "Terminated for alleged performance issues after complaint",
          "Strong documentation including performance reviews and emails"
        ],
        legalTerms: ["Title VII", "Gender Discrimination", "Retaliation", "Wrongful Termination", "NMHRA", "EEOC"],
        dates: ["January 15, 2023", "March 2024", "June 2024", "August 2024", "October 15, 2025"],
        financialInfo: ["$75,000 annual salary", "20% pay gap", "Lost wages claim"],
        lastModified: "2025-11-07",
        createdBy: "dorian@dvmlawyers.com"
      },
      {
        id: "file_002",
        clientName: "Jolee Auburne",
        fileName: "Jolee_Auburne_Evidence_Documentation.txt",
        fileType: "text/plain",
        content: `EVIDENCE DOCUMENTATION - JOLEE AUBURNE CASE
DVM Lawyers Confidential File

Case: Employment Age Discrimination
Client: Jolee Auburne
Employer: Southwest Tech Solutions
Supervisor: Mark Richardson
Date Range: January 2023 - Present`,
        summary: "Comprehensive evidence documentation for Jolee Auburne case including performance reviews, pay disparity proof, HR complaint records, and witness information supporting discrimination claims.",
        caseType: "Employment Discrimination",
        caseStatus: "Evidence Gathering",
        keyPoints: [
          "4.5/5.0 performance rating contradicts termination for performance",
          "Documented $15,000 annual pay gap with less experienced male colleague",
          "HR complaint filed August 2024, termination October 2024",
          "Three witnesses available to testify",
          "Strong case recommended for litigation"
        ],
        legalTerms: ["EEOC", "Protected Activity", "Retaliation", "Pay Equity", "Statute of Limitations"],
        dates: ["August 15, 2024", "September 5, 2024", "October 15, 2024", "July 15, 2026"],
        financialInfo: ["$75,000 salary", "$90,000 comparator salary", "$15,000 annual pay gap"],
        lastModified: "2025-11-07",
        createdBy: "dorian@dvmlawyers.com"
      },
      {
        id: "file_003",
        clientName: "Jolee Auburne",
        fileName: "Jolee_Auburne_Legal_Strategy.docx",
        fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        content: `LEGAL STRATEGY MEMORANDUM
DVM Lawyers - Jolee Auburne v. TechCorp Solutions Inc.

CASE OVERVIEW:
Strong employment discrimination case with clear evidence of gender-based pay discrimination and retaliation. Client has excellent documentation and credible witnesses.

CLAIMS TO PURSUE:
1. Title VII Gender Discrimination (Federal)
2. New Mexico Human Rights Act Violation (State)
3. Retaliation for Protected Activity
4. Wrongful Termination in Violation of Public Policy

LEGAL THEORIES:
1. Disparate Treatment: Unequal pay for equal work based on gender
2. Retaliation: Termination following protected HR complaint
3. Pretext: Performance issues raised only after complaint

JURISDICTION ANALYSIS:
- Federal Court: Title VII claims, diversity jurisdiction available
- State Court: NMHRA claims, supplemental state law claims
- Recommendation: File in federal court for broader remedies

DAMAGES CALCULATION:
- Back Pay: $75,000/year from termination date
- Front Pay: 2-3 years estimated ($150,000-$225,000)
- Pay Equity Loss: $15,000/year for 2 years = $30,000
- Emotional Distress: $50,000-$100,000
- Punitive Damages: Available under NMHRA
- Attorney Fees: Recoverable under both statutes

TOTAL ESTIMATED DAMAGES: $300,000-$500,000

LITIGATION TIMELINE:
Phase 1 (Months 1-2): EEOC complaint filing and processing
Phase 2 (Months 3-4): Right-to-sue letter and federal filing
Phase 3 (Months 5-12): Discovery and depositions
Phase 4 (Months 13-18): Motion practice and settlement negotiations
Phase 5 (Months 19-24): Trial preparation and trial

SETTLEMENT STRATEGY:
- Initial Demand: $400,000
- Minimum Acceptable: $250,000
- Key Settlement Points: Admission of wrongdoing, policy changes

DISCOVERY PRIORITIES:
1. All personnel files for client and comparators
2. Pay records for entire department
3. HR complaint investigations and policies
4. Email communications between management
5. Performance evaluation procedures and training

WITNESS PREPARATION:
1. Client: Focus on emotional impact and career damage
2. Maria Santos: HR complaint handling and investigation
3. David Kim: Performance history and discriminatory treatment
4. Jennifer Lee: Workplace culture and discriminatory comments

EXPERT WITNESSES:
- Employment statistician for pay analysis
- Vocational rehabilitation expert for damages
- Industrial psychologist for workplace culture assessment

CASE STRENGTHS:
- Clear timeline of retaliation
- Documented pay disparity
- Strong performance record
- Credible witnesses
- Good client presentation

CASE RISKS:
- Employer may claim legitimate business reasons
- Need to prove discriminatory intent
- Client's short tenure (2 years)

OVERALL ASSESSMENT: STRONG CASE WITH HIGH SETTLEMENT POTENTIAL`,
        summary: "Comprehensive legal strategy for Jolee Auburne employment discrimination case outlining claims, damages, timeline, and litigation approach with estimated recovery of $300,000-$500,000.",
        caseType: "Employment Discrimination",
        caseStatus: "Strategy Development",
        keyPoints: [
          "Multiple federal and state claims available",
          "Estimated damages range $300,000-$500,000",
          "Strong settlement potential with high recovery",
          "24-month litigation timeline projected",
          "Expert witnesses identified for damages proof"
        ],
        legalTerms: ["Title VII", "NMHRA", "Disparate Treatment", "Retaliation", "Punitive Damages"],
        dates: ["Months 1-24 litigation timeline", "EEOC filing deadline"],
        financialInfo: ["$300,000-$500,000 total damages", "$400,000 initial demand", "$250,000 minimum settlement"],
        lastModified: "2025-11-07",
        createdBy: "dorian@dvmlawyers.com"
      }
    ]
  },
  {
    name: "Michael Rodriguez",
    id: "client_002",
    email: "m.rodriguez@email.com",
    phone: "(575) 555-0145",
    caseType: "Wrongful Termination",
    status: "Settlement Negotiations",
    files: [
      {
        id: "file_004",
        clientName: "Michael Rodriguez",
        fileName: "Michael_Rodriguez_Intake_2025.pdf",
        fileType: "application/pdf",
        content: `CLIENT INTAKE - MICHAEL RODRIGUEZ
DVM Lawyers Employment Law Division

Date: October 28, 2025
Client: Michael Rodriguez
Position: Operations Manager
Employer: Southwest Manufacturing LLC
Termination Date: September 30, 2025

CASE SUMMARY:
Wrongful termination following workers' compensation claim and safety complaints. Client terminated after 8 years of employment following filing of OSHA complaint about unsafe working conditions.

TIMELINE:
- July 2025: Workplace injury - back strain from lifting
- August 2025: Filed workers' compensation claim
- August 2025: Filed OSHA complaint about safety violations
- September 2025: Received disciplinary warnings
- September 30, 2025: Terminated for "insubordination"

CLAIMS:
- Workers' Compensation Retaliation
- OSHA Retaliation (Whistleblower)
- Wrongful Termination in Violation of Public Policy

DAMAGES:
- Annual Salary: $65,000
- Medical expenses: $12,000
- Lost benefits value: $18,000/year`,
        summary: "Michael Rodriguez wrongful termination case involving retaliation for workers' compensation claim and OSHA safety complaint.",
        caseType: "Wrongful Termination",
        caseStatus: "Settlement Negotiations",
        keyPoints: [
          "8-year employment terminated after workers' comp claim",
          "OSHA complaint filed about safety violations",
          "Clear timeline of retaliation",
          "Multiple whistleblower protections applicable"
        ],
        legalTerms: ["Workers' Compensation", "OSHA Retaliation", "Whistleblower", "Public Policy"],
        dates: ["July 2025", "August 2025", "September 30, 2025"],
        financialInfo: ["$65,000 annual salary", "$12,000 medical expenses", "$18,000 annual benefits"],
        lastModified: "2025-10-28",
        createdBy: "dorian@dvmlawyers.com"
      }
    ]
  },
  {
    name: "Sarah Chen",
    id: "client_003",
    email: "sarah.chen@email.com",
    phone: "(505) 555-0167",
    caseType: "Harassment",
    status: "Active Litigation",
    files: [
      {
        id: "file_005",
        clientName: "Sarah Chen",
        fileName: "Sarah_Chen_Harassment_Documentation.pdf",
        fileType: "application/pdf",
        content: `SEXUAL HARASSMENT CASE - SARAH CHEN
DVM Lawyers Confidential File

Client: Sarah Chen
Employer: Rio Grande Financial Services
Position: Senior Accountant
Harasser: Director of Finance (Robert Thompson)

HARASSMENT INCIDENTS:
1. Unwelcome sexual comments about appearance (ongoing)
2. Inappropriate touching during meetings
3. Requests for sexual favors in exchange for advancement
4. Creation of hostile work environment

DOCUMENTATION:
- Text messages with inappropriate content
- Email communications
- Witness statements from 3 colleagues
- HR complaint filed June 2025
- No adequate response from employer

CLAIMS:
- Title VII Sexual Harassment
- NMHRA Sexual Harassment
- Intentional Infliction of Emotional Distress
- Negligent Supervision

STATUS: Active federal litigation filed October 2025`,
        summary: "Sarah Chen sexual harassment case with substantial evidence against Director of Finance and employer liability for inadequate response.",
        caseType: "Sexual Harassment",
        caseStatus: "Active Litigation",
        keyPoints: [
          "Multiple incidents of unwelcome sexual conduct",
          "Quid pro quo harassment for advancement",
          "Strong documentary evidence and witnesses",
          "Employer failed to adequately respond to complaint"
        ],
        legalTerms: ["Sexual Harassment", "Quid Pro Quo", "Hostile Work Environment", "Title VII"],
        dates: ["June 2025", "October 2025"],
        financialInfo: ["Senior Accountant salary", "Emotional distress damages"],
        lastModified: "2025-11-01",
        createdBy: "dorian@dvmlawyers.com"
      }
    ]
  }
];

export function findClientByName(name: string): Client | undefined {
  const searchName = name.toLowerCase().trim();
  
  return DVM_CLIENT_DATABASE.find(client => {
    const clientName = client.name.toLowerCase();
    const nameParts = clientName.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts[1];
    
    // Check various name formats
    return (
      clientName.includes(searchName) ||                    // Full name match
      searchName.includes(clientName) ||                    // Search contains full name
      searchName.includes(firstName) ||                     // First name match
      searchName.includes(lastName) ||                      // Last name match
      searchName === `${firstName} ${lastName}` ||          // "first last"
      searchName === `${lastName} ${firstName}` ||          // "last first"
      searchName === `${lastName}, ${firstName}` ||         // "last, first"
      searchName === `${firstName}, ${lastName}` ||         // "first, last"
      searchName.replace(/,\s*/g, ' ') === clientName ||    // Remove commas and match
      clientName === searchName.replace(/,\s*/g, ' ')       // Reverse check
    );
  });
}

export function searchClientFiles(query: string): ClientFile[] {
  const searchQuery = query.toLowerCase().trim();
  const allFiles: ClientFile[] = [];
  
  DVM_CLIENT_DATABASE.forEach(client => {
    // Enhanced name matching for clients
    const clientName = client.name.toLowerCase();
    const nameParts = clientName.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts[1];
    
    const nameMatches = (
      clientName.includes(searchQuery) ||
      searchQuery.includes(clientName) ||
      searchQuery.includes(firstName) ||
      searchQuery.includes(lastName) ||
      searchQuery.replace(/,\s*/g, ' ').includes(clientName) ||
      clientName.includes(searchQuery.replace(/,\s*/g, ' '))
    );
    
    client.files.forEach(file => {
      if (file.clientName.toLowerCase().includes(searchQuery) ||
          file.fileName.toLowerCase().includes(searchQuery) ||
          file.content.toLowerCase().includes(searchQuery) ||
          file.summary.toLowerCase().includes(searchQuery) ||
          file.caseType.toLowerCase().includes(searchQuery) ||
          file.caseStatus.toLowerCase().includes(searchQuery) ||
          nameMatches) {
        allFiles.push(file);
      }
    });
  });
  
  console.log('[DATABASE] Search for "' + query + '" found', allFiles.length, 'files');
  return allFiles;
}

export function getAllClients(): Client[] {
  return DVM_CLIENT_DATABASE;
}

export function findClientFileById(fileId: string): ClientFile | undefined {
  for (const client of DVM_CLIENT_DATABASE) {
    const file = client.files.find(f => f.id === fileId);
    if (file) {
      return file;
    }
  }
  return undefined;
}