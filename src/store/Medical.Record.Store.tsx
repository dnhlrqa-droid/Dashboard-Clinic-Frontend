import { createApi } from "@reduxjs/toolkit/query/react";
import type { MedicalRecordData } from "../types/Types";
import { baseQueryWithReauth } from "./baseQueryWithReauth";



export const MedicalRecordStore = createApi({
  reducerPath: "medicalRecord",
  baseQuery: baseQueryWithReauth,
   tagTypes: ["medicalRecord"],
    endpoints: (build) => ({
        getMedicalRecordAPI: build.query<MedicalRecordData, {page: number, search: string} | void>({
            query: (params) => { 
                const Search = params?.search;
               return Search ? `medical-records?page=${params?.page || 1}&limit=20&search=${encodeURIComponent(Search)}` :
                `medical-records?page=${params?.page || 1}&limit=20`
            },
            providesTags: ["medicalRecord"],
        }),
        createMedicalRecord: build.mutation({
            query: (newMedicalRecord) => ({
               url: `create/medical-record`,
               method: 'POST',
               body: newMedicalRecord,
            }), invalidatesTags: ["medicalRecord"],
        }),

    })
});


export const { useLazyGetMedicalRecordAPIQuery, useCreateMedicalRecordMutation } = MedicalRecordStore;