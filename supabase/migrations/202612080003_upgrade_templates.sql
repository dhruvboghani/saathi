-- Upgrade document_templates with complete, proper Indian citizen & legal formatting

update public.document_templates
set body_template = $rti$To,
The Public Information Officer (PIO),
{{department}},
{{city}}

Subject: Application under Section 6(1) of the Right to Information Act, 2005 — {{subject}}

Sir / Madam,

I, {{applicant_name}}, a citizen of India residing at {{applicant_address}}, {{city}}, hereby request the following information under Section 6(1) of the Right to Information Act, 2005:

{{details}}

2. Application Fee: I am ready to pay the prescribed application fee of Rs. 10/- (or enclose Indian Postal Order / Court Fee Stamp / online receipt) as applicable.
3. Period: Kindly provide the requested information within 30 days as mandated under Section 7(1) of the RTI Act, 2005. If the information pertains to another public authority, please transfer this application under Section 6(3) within 5 days and intimate me.

Place: {{city}}
Date: ____________________

Yours faithfully,
{{applicant_name}}
Address: {{applicant_address}}$rti$
where type = 'rti' and language = 'en';

update public.document_templates
set body_template = $rent$RESIDENTIAL RENT AGREEMENT (11 MONTHS)

This Rent Agreement is made and executed at {{city}} on this _____ day of ____________, 20____,

BETWEEN
{{landlord_name}} (hereinafter referred to as the "LANDLORD / OWNER", which expression shall include his/her heirs and assigns) of the ONE PART;

AND
{{tenant_name}} (hereinafter referred to as the "TENANT", which expression shall include his/her heirs and assigns) of the OTHER PART.

WHEREAS the Landlord is the lawful owner of the residential premises situated at:
{{property_address}}, {{city}} ("Premises").

NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:
1. Term: The tenancy shall be for a period of 11 (Eleven) months commencing from ____________.
2. Monthly Rent: The Tenant shall pay a monthly rent of Rs. {{monthly_rent}}/- on or before the 5th day of each English calendar month.
3. Security Deposit: The Tenant has paid an interest-free refundable security deposit of Rs. {{deposit}}/-, which shall be refunded at the time of handing over vacant, peaceful possession of the Premises after deducting any unpaid dues or damages.
4. Utilities & Maintenance: Electricity, water, and society maintenance charges shall be borne by the Tenant as per actual bills.
5. Notice Period: Either party may terminate this agreement by giving 1 (One) month's prior written notice.
6. Residential Use Only: The Premises shall be used strictly for residential purposes and shall not be sublet without the Landlord's written consent.

IN WITNESS WHEREOF, both parties have signed this agreement on the date and place mentioned above.

Landlord Signature: ____________________ ({{landlord_name}})
Tenant Signature:   ____________________ ({{tenant_name}})

Witness 1: ____________________
Witness 2: ____________________$rent$
where type = 'rent-agreement' and language = 'en';

update public.document_templates
set body_template = $cons$LEGAL NOTICE UNDER THE CONSUMER PROTECTION ACT, 2019

Date: ____________________
Place: {{city}}

From:
{{complainant_name}}
{{city}}

To:
The Manager / Proprietor,
{{seller_name}}

Subject: Notice regarding defective {{product_name}} / deficiency in service (Amount: Rs. {{amount}}/-)

Sir / Madam,

1. That I, {{complainant_name}}, purchased {{product_name}} from your establishment for a sum of Rs. {{amount}}/-.
2. That shortly after purchase, the following defect / deficiency occurred:
{{issue}}
3. That despite repeated requests, you have failed to repair, replace, or refund the said amount, which amounts to an unfair trade practice and deficiency in service under the Consumer Protection Act, 2019.

TAKE NOTICE that you are hereby called upon to refund Rs. {{amount}}/- (or provide a defect-free replacement) within 15 (Fifteen) days from receipt of this notice, failing which I shall be constrained to file a formal complaint before the District Consumer Disputes Redressal Commission at your risk as to costs and compensation.

Yours sincerely,
{{complainant_name}}
{{city}}$cons$
where type = 'consumer-complaint' and language = 'en';

update public.document_templates
set body_template = $aff$SELF-DECLARATION AFFIDAVIT

I, {{deponent_name}}, S/o / D/o / W/o {{parent_name}}, aged about ____ years, residing at {{city}}, do hereby solemnly affirm and declare on oath as under:

1. That I am a citizen of India and a permanent resident of the address stated above.
2. That I make this solemn declaration for the following purpose:
{{statement}}
3. That the facts stated above are true and correct to the best of my personal knowledge and belief, and nothing material has been concealed therefrom.

VERIFICATION
Verified at {{city}} on this _____ day of ____________, 20____ that the contents of paragraphs 1 to 3 of this affidavit are true and correct to the best of my knowledge and belief.

DEPONENT
({{deponent_name}})$aff$
where type = 'affidavit' and language = 'en';
