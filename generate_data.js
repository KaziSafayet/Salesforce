const fs = require('fs');
const { faker } = require('@faker-js/faker');

function sfId(prefix) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let id = prefix + '1h00000';
    for(let i = 0; i < 8; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id; // 18 chars long
}

function randomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function toCSV(data) {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(h => {
        let val = row[h];
        if (val === null || val === undefined) val = '';
        val = String(val).replace(/"/g, '""');
        if (val.includes(',') || val.includes('\n') || val.includes('"')) {
            val = `"${val}"`;
        }
        return val;
    }).join(','));
    return [headers.join(','), ...rows].join('\n');
}

const START_DATE = new Date('2025-01-01');
const END_DATE = new Date('2026-06-30');
const industries = ['Technology', 'Healthcare', 'Manufacturing', 'Retail', 'Financial Services', 'Construction', 'Education', 'Logistics'];

// 1. Users (Prefix 005)
const users = Array.from({ length: 10 }, () => ({
    Id: sfId('005'),
    FirstName: faker.person.firstName(),
    LastName: faker.person.lastName(),
    Email: faker.internet.email(),
    IsActive: true
}));
fs.writeFileSync('User.csv', toCSV(users));

// 2. Campaigns (Prefix 701)
const campaigns = Array.from({ length: 20 }, (_, i) => ({
    Id: sfId('701'),
    Name: `${faker.company.catchPhraseAdjective()} ${faker.company.buzzNoun()} Campaign 2025`,
    Status: faker.helpers.arrayElement(['Planned', 'In Progress', 'Completed', 'Aborted']),
    IsActive: true,
    ExpectedRevenue: faker.number.int({ min: 10000, max: 500000 }),
    BudgetedCost: faker.number.int({ min: 1000, max: 50000 }),
    CreatedDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0]
}));
fs.writeFileSync('Campaign.csv', toCSV(campaigns));

// 3. Accounts (Prefix 001)
const accounts = Array.from({ length: 150 }, () => {
    const isUS = Math.random() < 0.8; // mostly US
    return {
        Id: sfId('001'),
        Name: faker.company.name(),
        Industry: faker.helpers.arrayElement(industries),
        AnnualRevenue: faker.number.int({ min: 50000, max: 3000000 }),
        NumberOfEmployees: faker.number.int({ min: 5, max: 200 }),
        BillingStreet: faker.location.streetAddress(),
        BillingCity: faker.location.city(),
        BillingState: faker.location.state(),
        BillingPostalCode: faker.location.zipCode(),
        BillingCountry: isUS ? 'United States' : faker.helpers.arrayElement(['Canada', 'United Kingdom']),
        Phone: faker.phone.number(),
        OwnerId: faker.helpers.arrayElement(users).Id,
        CreatedDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0]
    };
});
fs.writeFileSync('Account.csv', toCSV(accounts));

// 4. Contacts (Prefix 003)
const contacts = Array.from({ length: 400 }, () => {
    const acc = faker.helpers.arrayElement(accounts);
    return {
        Id: sfId('003'),
        FirstName: faker.person.firstName(),
        LastName: faker.person.lastName(),
        Email: faker.internet.email(),
        Phone: faker.phone.number(),
        MobilePhone: faker.phone.number(),
        MailingStreet: acc.BillingStreet,
        MailingCity: acc.BillingCity,
        MailingState: acc.BillingState,
        MailingPostalCode: acc.BillingPostalCode,
        MailingCountry: acc.BillingCountry,
        AccountId: acc.Id,
        OwnerId: faker.helpers.arrayElement(users).Id,
        CreatedDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0]
    };
});
fs.writeFileSync('Contact.csv', toCSV(contacts));

// 5. Opportunities (Prefix 006)
const stages = [
    { Name: 'Prospecting', Prob: 10, Closed: false, Won: false },
    { Name: 'Qualification', Prob: 20, Closed: false, Won: false },
    { Name: 'Needs Analysis', Prob: 30, Closed: false, Won: false },
    { Name: 'Value Proposition', Prob: 50, Closed: false, Won: false },
    { Name: 'Negotiation/Review', Prob: 90, Closed: false, Won: false },
    { Name: 'Closed Won', Prob: 100, Closed: true, Won: true },
    { Name: 'Closed Lost', Prob: 0, Closed: true, Won: false }
];
const opportunities = Array.from({ length: 250 }, () => {
    const acc = faker.helpers.arrayElement(accounts);
    let r = Math.random();
    let stage;
    if (r < 0.65) stage = faker.helpers.arrayElement(stages.slice(0, 5));
    else if (r < 0.90) stage = stages[5];
    else stage = stages[6];

    return {
        Id: sfId('006'),
        Name: `${acc.Name} - ${faker.commerce.productName()}`,
        AccountId: acc.Id,
        Amount: faker.number.int({ min: 5000, max: 150000 }),
        StageName: stage.Name,
        Probability: stage.Prob,
        CloseDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0],
        IsClosed: stage.Closed,
        IsWon: stage.Won,
        OwnerId: faker.helpers.arrayElement(users).Id,
        CampaignId: Math.random() < 0.5 ? faker.helpers.arrayElement(campaigns).Id : '',
        CreatedDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0]
    };
});
fs.writeFileSync('Opportunity.csv', toCSV(opportunities));

// 6. Leads (Prefix 00Q)
const leads = Array.from({ length: 300 }, () => {
    const isConverted = Math.random() < 0.3; // 30% converted
    return {
        Id: sfId('00Q'),
        FirstName: faker.person.firstName(),
        LastName: faker.person.lastName(),
        Company: faker.company.name(),
        Email: faker.internet.email(),
        Phone: faker.phone.number(),
        Status: isConverted ? 'Closed - Converted' : faker.helpers.arrayElement(['Open - Not Contacted', 'Working - Contacted']),
        IsConverted: isConverted,
        OwnerId: faker.helpers.arrayElement(users).Id,
        ConvertedAccountId: isConverted ? faker.helpers.arrayElement(accounts).Id : '',
        ConvertedContactId: isConverted ? faker.helpers.arrayElement(contacts).Id : '',
        ConvertedOpportunityId: isConverted ? faker.helpers.arrayElement(opportunities).Id : '',
        CreatedDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0]
    };
});
fs.writeFileSync('Lead.csv', toCSV(leads));

// 7. Cases (Prefix 500)
const cases = Array.from({ length: 200 }, () => {
    const createdDate = randomDate(START_DATE, END_DATE);
    const isClosed = Math.random() < 0.7; // 70% closed
    let closedDate = '';
    if (isClosed) {
        const resolutionDays = faker.number.int({ min: 1, max: 14 });
        closedDate = new Date(createdDate.getTime() + resolutionDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    }
        const acc = faker.helpers.arrayElement(accounts);
        let accContacts = contacts.filter(c => c.AccountId === acc.Id);
        if (accContacts.length === 0) accContacts = contacts;

        return {
            Id: sfId('500'),
            Subject: `Issue with ${faker.commerce.product()}`,
            Status: isClosed ? 'Closed' : faker.helpers.arrayElement(['New', 'Working', 'Escalated']),
            Priority: faker.helpers.arrayElement(['Low', 'Medium', 'High']),
            AccountId: acc.Id,
            ContactId: faker.helpers.arrayElement(accContacts).Id,
            OwnerId: faker.helpers.arrayElement(users).Id,
            CreatedDate: createdDate.toISOString().split('T')[0],
            ClosedDate: closedDate
        };
});
fs.writeFileSync('Case.csv', toCSV(cases));

// 8. Tasks (Prefix 00T)
const tasks = Array.from({ length: 800 }, () => {
    const isOpp = Math.random() < 0.5;
    return {
        Id: sfId('00T'),
        Subject: faker.helpers.arrayElement(['Call', 'Email', 'Meeting', 'Follow-up', 'Send Quote']),
        Status: Math.random() < 0.75 ? 'Completed' : 'Open',
        Priority: faker.helpers.arrayElement(['Normal', 'High']),
        OwnerId: faker.helpers.arrayElement(users).Id,
        WhoId: faker.helpers.arrayElement(contacts).Id,
        WhatId: isOpp ? faker.helpers.arrayElement(opportunities).Id : faker.helpers.arrayElement(accounts).Id,
        ActivityDate: randomDate(START_DATE, END_DATE).toISOString().split('T')[0]
    };
});
fs.writeFileSync('Task.csv', toCSV(tasks));

console.log('All files generated successfully with Faker!');
