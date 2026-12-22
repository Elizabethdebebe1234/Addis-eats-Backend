## ADDIS EATS API

## API Testing and Security Verification Report

Project: Addis Eats API

Testing Tool: Postman

Testing Type: API Functional Testing, Authentication, Authorization, Ownership, and File

Upload Validation

Environment: Local Development

Base URL: {{baseUrl}} (configured in the Postman environment)

## 1. Introduction

This document records the API testing performed on the Addis Eats backend using Postman. The purpose of testing is to verify that the API endpoints work correctly and that authentication, authorization, ownership restrictions, and file upload validation are enforced.

Testing is organized into Postman collections and folders to make requests easy to locate, execute, and review.

## 2. Postman Collection Structure

The Postman collection is organized as follows:

## 2.1 Auth

- Login  Customer

- Login  Staff

- Register

- Login  Invalid Credentials

## 2.2 Orders

- Get All Orders

- Get Order By ID

- Create Order

- Update Order Status

- Ownership

## 2.3 Restaurants


- Get All Restaurants

- Get Restaurant By ID

- Get Restaurant Invalid ID

## 2.4 Dishes

- All Dishes

- Get Dish By ID

- Get Nonexistent Dish

- Filter Dishes By Restaurant

- Invalid Restaurant Filter

- Create Dish (Staff)

- Create Dish (Customer)

## 2.5 Security and Authorization

- Access without Token

- Access with Invalid Token

- Customer Access to Staff Endpoint

- Staff Access to Staff Endpoint

- Staff Access to Protected Endpoint

- Ownership Restriction

## 2.6 File Uploads

- Upload Restaurant Image

- Upload Oversized Image

- Upload as Customer

- Upload Invalid Image Content

## 3. Authentication Testing

Objective: Verify that users can authenticate and that invalid credentials or tokens are rejected.

| Test | Description | Result |
| --- | --- | --- |
| Customer | Log in using customer credentials | Successful login and access token |
| Login |   |   |


*Log in using staff credentials*

*Staff Login*

*Register a new user*

*Registration*

*Log in with incorrect credentials*

*Invalid Credentials*

*Successful login and access token*

*Successful registration*

*401 Unauthorized*


## 4. Orders API Testing

Objective: Verify order retrieval, creation, status updates, and ownership restrictions.

Test

Retrieve the available orders

Description

Result

Get All

Orders

## Retrieve an order using its ID

*Get Order By ID*

200 OK for an accessible order

First we have got 400

since the given

information was not

## Submit a valid order

enough and then after we

edit it like with customer

token and {

"restaurantId": 1,

Create

"area": "Bole",

Order

"lines": [

{

"dishId": 1,

"quantity": 2

},

{

"dishId": 2,


"quantity": 1

}

]

} this information

We got 201 Created.

*Update an order's status with an authorized account*

Update

Order

Status

*Attempt to access another customer's order*

## 5. Restaurants API Testing

Objective: Verify restaurant retrieval and handling of invalid identifiers.

| Test | Description | Result |
| --- | --- | --- |
| Get All Restaurants Retrieve all restaurants |   | 200 OK |


*Retrieve a restaurant using a valid ID*

*Get Restaurant By ID*

*Request a restaurant that does not exist*

Get Restaurant

404 Not Found

Invalid ID

## 6. Dishes API Testing

Objective: Verify dish retrieval, filtering, creation, and role-based access.

| Test | Description | Result |
| --- | --- | --- |
| All Dishes | Retrieve all dishes | 200 OK |


Retrieve a dish by valid ID

Get Dish By ID

200 OK

Request a dish that does not exist

Get Nonexistent

404 Not Found

Dish

Filter dishes using a valid restaurant ID

Filter Dishes By

Restaurant

Validation error or 404, according to implementation

Invalid

Filter using an invalid restaurant ID

Restaurant Filter


## 7. Security and Authorization Testing

Objective: Confirm that protected endpoints enforce authentication, role-based permissions, and ownership restrictions.

Unauthorized

| Test | Description | Result |
| --- | --- | --- |
|   |   | 401 |
|   |   | Access without Token Request a protected endpoint without authentication |
|   |   | Unauthorized |


## Send an invalid bearer token

## Access with Invalid Token

## Customer attempts to access a staff-only endpoint

Customer Access to Staff Endpoint

403 Forbidden

## Security concepts verified:

- Authentication using JWT bearer tokens.

- Role-based authorization.

- Protection of staff-only endpoints.

- Ownership checks for customer resources.

- Rejection of unauthenticated requests.

## 8. File Upload Testing

Objective: Verify that restaurant image uploads are restricted by user permissions, file size, and image content validation.


Test

Description

Result

Authorized restaurant/staff user uploads a valid image

Upload

Restaurant

Successful upload

Image

Upload an image exceeding the 2 MB limit

Upload

413 Payload Too

Oversized

Large

Image

Customer attempts to upload a restaurant image

Upload as

403 Forbidden

Customer

Upload

422 Unprocessable Entity, if configured by the implementation

Invalid

Upload a file that is not valid image content

Image

Content


## Validation areas:

- User authorization.

- Maximum upload size.

- Image content validation.

- Correct handling of invalid uploads.

## 9. Conclusion

The API functional and security testing for the Addis Eats backend has been carried out using Postman. I completed testing of the main modules, including Authentication, Orders, Restaurants, and Dishes, as well as Security and Authorization and File Uploads. During testing, I verified successful user authentication and registration, order creation and status updates, restaurant and dish retrieval, and role-based access restrictions. I also tested unauthorized access, invalid tokens, ownership restrictions, and file upload validation, including oversized files and invalid image content. One issue encountered during order creation was resolved by providing the required information and using a valid customer token, resulting in a successful 201 Created response. Overall, this testing helped verify the main API functionalities, identify and resolve request-related issues, and confirm the implementation of important authentication, authorization, and input-validation protections.
