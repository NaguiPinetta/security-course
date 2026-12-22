# Key points · 12.1 Shared responsibility

## What this lesson covers
at: the four service models (IaaS, PaaS, SaaS and serverless)
Four service models, who patches, configures and holds data in each, how to write it down for one service, and what to do where the line is unclear.

## Four service models
at: Think about getting dinner
**IaaS** rents machines, **PaaS** runs your code, **serverless** runs functions when called, **SaaS** is a finished product. Each step hands more work to the provider.

## Who does what
at: The **shared responsibility model** says which side
The provider takes on more patching from IaaS to SaaS. Access, exposure and what data goes in stay yours in every model.

## Lines that surprise people
at: **Two lines that surprise people.**
Patches stop on unsupported runtime versions, and "managed" says nothing about your settings. Check each product's documentation; write "open" where it is silent.

## Why write it down
at: Unowned jobs stay undone
Unowned jobs stay undone, a move changes several rows at once, and a provider's audit report covers only the provider's side.

## Your service
at: List every place your service runs or keeps data
List where the service runs and keeps data, mark each model, fill the rows and put a person's name on each job that is yours.

## The lab's three files
at: helpdesk-lab ships three files
A Dockerfile, a cluster manifest and Terraform describe the lab's platform. Their settings are yours in any service model.
