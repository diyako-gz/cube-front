"use client";
import {use} from 'react';
import {RegistrationPayment} from '@/components/groups/RegistrationPayment';
export default function MemberPayment({params}:{params:Promise<{id:string}>}){const {id}=use(params);return <RegistrationPayment path={'/group-portal/'+id} authenticated/>}
